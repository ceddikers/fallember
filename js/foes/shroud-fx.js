'use strict';
// THE SHROUDED MAN'S EFFECTS AND SOUNDS, ON FOOT (moves: shroud-moves.js; body: shroud.js; the change and after: shroud2-fx.js).
//
// One light, starlight at dawn: cream in the middle, rose round it, going out through wine. What is his alone: the sword is in five
// pieces, so every cut of it is five thin lines side by side with dark between them; and the pieces go where he tells them.

const SHX = ['#ffffff', '#fff3de', '#ffd6bc', '#f58aa0', '#a43e66', '#551d44', '#241334'], SHR_LT = [255, 190, 170], SHR_NT = '#05040c';
const shrHex = i => SHX[clamp(Math.round(i), 0, 6)];
// where he is at T and everything on him then; and (live) as he is drawn now. w(): a point of his to the stage
function shrPt(a, T, raw) {
  const v = View.of(a.actor), D = raw || !View.dispTime ? T : View.dispTime(a, T), p = Object.assign({}, poseAt(actionKeys(a), SHR_POSES, 'idle', D)); p.wn = a.actor.shrWing ? 1 : 0;
  const G = shrRig(p), d = View.dirOf(a.actor), s = p.fl > 0.5 ? d : -d, S = View.strikeAt(a), x = lerp(v.u.x, S.x, p.adv || 0) + View.pastOf(a, p), y = lerp(v.u.y, S.y, p.adv || 0); return { p, G, s, x, y, w: P => ({ x: x + s * P.x, y: y + P.y - (p.jy || 0) }) };
}
function shrLive(v) { const G = shrRig(v.p), s = v.flip ? -1 : 1; return { G, s, w: P => ({ x: v.x + s * P.x, y: v.y + (v.lift || 0) + P.y }) }; }
const shrWA = (s, a) => (s > 0 ? a : 180 - a);          // an angle of his, on the stage
function shrPaint(q, x0, y0, x1, y1, fn, al, line = true) {
  const S = shrPaint.S || (shrPaint.S = []), k = shrPaint.k = ((shrPaint.k || 0) + 1) % 40, st = S[k] = S[k] || {}; x0 = Math.max(x0, -80); x1 = Math.min(x1, 720); y0 = Math.max(y0, -60); y1 = Math.min(y1, 400); if (x1 - x0 < 2 || y1 - y0 < 2) return;
  castRamps(SHK); prBegin(Math.floor(x0), Math.floor(y0), Math.ceil(Math.min(x1, x0 + 438)), Math.ceil(Math.min(y1, y0 + 438))); fn(SHK.R); sprKeep(st, line, null, '#ffd6bc'); sprDraw(q, st, 0, 0, { alpha: al == null ? 1 : al });
}
// a piece of the sword loose in the world: its middle at (x, y), pointing along an (stage degrees)
function shrLoose(q, x, y, an, last, al) { shrPaint(q, x - 25, y - 25, x + 25, y + 25, R => { const c = castAt({ x, y }, an); shrPiece((k, w = 0) => c(k - SHR_PL / 2, w), R, last); }, al); }
const shrPx = (q, x, y, c, w = 1, h = 1) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, h); };
// a thread of light from a to b, trembling; k how strong
function shrThread(q, a, b, t, k = 1, bow = 0) {
  const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < 1 || k <= 0) return; const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, gl = Math.floor(t * 18);
  for (let i = 0; i <= L; i++) { const u = i / L, o = bow * 4 * u * (1 - u), z = hash2(i >> 1, gl, 5), x = a.x + ux * i - uy * o, y = a.y + uy * i + ux * o; if (z > 0.35 + 0.65 * k) continue; shrPx(q, x, y, z < 0.4 * k ? SHX[1] : z < 0.75 * k ? SHX[2] : SHX[3]); if (k > 0.5 && z < 0.5) shrPx(q, x, y + 1, SHX[4]); }
}
// one thin line of light: full at the middle, nothing at the ends. h its half width there
function shrLine(q, x, y, an, L, h, c0 = 0, seed = 1, die = 0) {
  const c = Math.cos(an), s = Math.sin(an); for (let i = -L; i <= L; i += 0.8) { const f = i / L, W = h * Math.pow(Math.max(0, 1 - f * f), 1.5); if (W < 0.18 || (die > 0 && bzNoise(i / 5, seed, 3) < die)) continue; const n = Math.max(0, Math.round(W)); for (let j = -n; j <= n; j++) shrPx(q, x + c * i - s * j, y + s * i + c * j, shrHex(c0 + (n ? Math.abs(j) / n * 2.6 : 0) + Math.abs(f) * 1.4 + die * 2)); }
}

// ---------------------------------------------------------------- the swing: five lines, one for each piece
// e: a, t0, T1, tail. The edge is followed round his hand between two drawings, and each piece keeps its own band, thinning to a line
FX_KINDS.shrArc = (q, e, u, dt) => {
  const T = e.t0 + dt, C = e.C || (e.C = []), add = t => { const P = shrPt(e.a, t, e.raw), G = P.G; C.push({ t, h: P.w(G.grip), p: G.pc.map(c => P.w(c)), e: P.w(G.tip), st: G.step, ln: G.len }); };
  if (T <= e.T1 + 0.05) for (let t = e.at1 == null ? e.t0 : e.at1 + 0.0125; t <= Math.min(T, e.T1); t += 0.0125) { add(t); e.at1 = t; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const K = C.filter(c => T - c.t < e.tail + 0.03); if (K.length < 2) return; for (const c of K) for (const p of [c.p[0], c.e, c.p[2]]) { x0 = Math.min(x0, p.x - 9); x1 = Math.max(x1, p.x + 9); y0 = Math.min(y0, p.y - 9); y1 = Math.max(y1, p.y + 9); }
  x0 = Math.max(-40, Math.floor(x0)); y0 = Math.max(-40, Math.floor(y0)); x1 = Math.min(680, x1); y1 = Math.min(e.ground || 352, y1); const w = Math.ceil(x1) - x0 + 2, h = Math.ceil(y1) - y0 + 2; if (w < 3 || h < 3 || w * h > 220000) return; const A = new Int8Array(w * h).fill(-1);
  for (let i = 1; i < K.length; i++) {
    const a = K[i - 1], b = K[i], pa = Math.atan2(a.e.y - a.h.y, a.e.x - a.h.x), pb = Math.atan2(b.e.y - b.h.y, b.e.x - b.h.x); let d = pb - pa; d -= Math.round(d / TAU) * TAU; const R1 = Math.max(a.ln, b.ln), ar = Math.abs(d) * R1 + Math.hypot(b.h.x - a.h.x, b.h.y - a.h.y); if (ar < (e.slow || 1.4)) continue; const n = Math.ceil(ar / 0.8);
    for (let j = 0; j < n; j++) {
      const f = j / n, an = pa + d * f, hx = lerp(a.h.x, b.h.x, f), hy = lerp(a.h.y, b.h.y, f), st = lerp(a.st, b.st, f), v = 1 - (T - lerp(a.t, b.t, f)) / e.tail; if (v <= 0) continue; const c = Math.cos(an), s = Math.sin(an);
      for (let k = 0; k < 5; k++) { const r0 = 8.4 + k * st, L = k === 4 ? 21 : 16, wd = L * Math.pow(v, 1.6); for (let g = L - wd; g <= L; g += 0.8) { const X = Math.round(hx + c * (r0 + g)) - x0, Y = Math.round(hy + s * (r0 + g)) - y0; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const edge = (L - g) / Math.max(1, wd); A[Y * w + X] = clamp(Math.round((1 - v) * 4.4 + edge * 2.6 + (hash2(X >> 1, Y, 4) - 0.5) * 0.9), 0, 6); } }
    }
  }
  for (let y = 0; y < h; y++) { let run = 0, c0 = -1; for (let x = 0; x <= w; x++) { const c = x < w ? A[y * w + x] : -1; if (c !== c0) { if (c0 >= 0) { q.fillStyle = SHX[c0]; q.fillRect(x0 + run, y + y0, x - run, 1); } run = x; c0 = c; } } }
};
// the cut itself: five lines already there across them, that open, and go. an (rad) which way; L how long; w how wide
FX_KINDS.shrOpen = (q, e, u, dt) => {
  const c = Math.cos(e.an), s = Math.sin(e.an), g = easeOut(clamp(dt / 0.05, 0, 1));
  for (let i = 0; i < 5; i++) { const o = (i - 2) * (e.gap || 6), d = dt - Math.abs(i - 2) * 0.018; if (d < 0) continue; const k = clamp((d - 0.05) / 0.12, 0, 1), die = clamp((u - 0.45) / 0.55, 0, 1), L = e.L * (1 - 0.13 * Math.abs(i - 2)) * g * (1 + 0.15 * k), dr = (i - 2) * 5 * easeOut(clamp((u - 0.1) / 0.9, 0, 1)), z = i % 2 ? 7 : -5; shrLine(q, e.x - s * (o + dr) + c * z, e.y + c * (o + dr) + s * z, e.an, L, (i === 2 ? 2.6 : 1.7) * (e.w || 1) * (0.35 + 0.9 * k) * (1 - die), die * 2, e.seed + i, die * 0.8); }
  for (let i = 0; i < (e.n || 16); i++) { const z = j => hash2(i, j, e.seed), l = e.life * (0.5 + 0.5 * z(1)); if (dt > l) continue; const r = (z(2) - 0.5) * 2 * e.L * 0.7, v = (z(3) - 0.5) * 110, k = dt / l, ss = 1 - Math.exp(-dt * 5); shrPx(q, e.x + c * r - s * v * ss * 0.5 + c * v * 0.6 * ss, e.y + s * r + c * v * ss * 0.5 + 34 * k * k, shrHex(k * 5), k < 0.4 && i % 3 === 0 ? 2 : 1); }
};
// the cut that has not happened yet
FX_KINDS.shrWait = (q, e, u, dt, t) => { const c = Math.cos(e.an), s = Math.sin(e.an); for (let i = 0; i < 5; i++) { const o = (i - 2) * 8, L = e.L * (1 - 0.13 * Math.abs(i - 2)) * easeOut(clamp(dt / 0.1, 0, 1)); for (let k = -L; k < L; k++) if (hash2(Math.floor(k), i, 3) < 0.3 + 0.35 * u) shrPx(q, e.x + c * k - s * o, e.y + s * k + c * o, hash2(Math.floor(k), Math.floor(t * 12), i) < 0.2 + u * 0.3 ? SHX[3] : SHX[4]); } };
// the light his eye leaves when he moves fast
FX_KINDS.shrEye = (q, e, u, dt) => {
  const v = View.of(e.a.actor), C = e.C || (e.C = []), T = e.t0 + dt; if (v && v.p && v.p.lHx != null && T < e.T1) { const z = shrLive(v), E = z.w(z.G.eye), l = C[C.length - 1]; if (!l || Math.hypot(l.x - E.x, l.y - E.y) > 0.5) C.push({ x: E.x, y: E.y, t: T }); }
  for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], k = (T - b.t) / 0.34; if (k >= 1) continue; const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y)); for (let j = 0; j < n; j++) { const f = j / n; shrPx(q, lerp(a.x, b.x, f), lerp(a.y, b.y, f), shrHex(0.6 + k * 4.4), 1, k < 0.35 ? 2 : 1); } }
};
// a four-armed star: r its long arms
function shrStar(q, x, y, r, t = 0, c = 0) {
  if (r < 0.7) return; x = Math.round(x); y = Math.round(y); for (let k = 0; k <= r; k++) { const f = k / r, w = Math.max(0, Math.round((1 - f) * (1 - f) * r * 0.2)); for (let j = -w; j <= w; j++) { const C = shrHex(c + f * 2.6 + (w ? Math.abs(j) / w * 1.4 : 0)); for (const s of [-1, 1]) { shrPx(q, x + j, y + s * k, C); shrPx(q, x + s * k * 0.72, y + j, C); } } }
  const d = r * 0.34; for (let k = 0; k <= d; k++) for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) shrPx(q, x + a * k, y + b * k, shrHex(c + 1 + k / d * 3));
}
FX_KINDS.shrGlint = (q, e, u, dt, t) => shrStar(q, e.x, e.y, e.r * Math.sin(Math.min(1, u * 1.15) * Math.PI), t);
FX_KINDS.shrMotes = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), l = e.life * (0.4 + 0.6 * z(1)); if (dt > l) continue; const k = dt / l, s = 1 - Math.exp(-dt * 2.4); shrPx(q, e.x + (z(2) - 0.5) * e.w + (z(3) - 0.5) * (e.sp || 60) * s, e.y + (z(5) - 0.5) * (e.h || 20) - (e.up || 40) * z(4) * s, shrHex(0.6 + k * 5 + (z(6) < 0.3 ? 1 : 0)), z(6) < 0.25 && k < 0.5 ? 2 : 1); } };
// a short tail of light behind something going from o to p
function shrTail(q, p, o, n, w = 2) { const l = Math.hypot(p.x - o.x, p.y - o.y), m = Math.min(n, l * 2.2); if (l > 3) for (let j = 0; j < m; j++) { const f = j / m, h = f < 0.35 ? w : 1; shrPx(q, p.x + (o.x - p.x) / l * j, p.y + (o.y - p.y) / l * j - (h >> 1), shrHex(0.4 + f * 5.2), 1, h); } }

// ---------------------------------------------------------------- Long Reach: the sword across the whole stage on a thread of light
// e: H(T) the hand, B the one it goes through, L0 L1. Piece i, at T: { x, y, a }
function shrWhipAt(e, i, T) {
  const H = e.H(T), dx = e.B.x - H.x, dy = e.B.y - H.y, d = Math.hypot(dx, dy), D = d + 74, ux = dx / d, uy = dy / d, go = clamp((T - e.t0) / (e.L0 + 0.07 - e.t0), 0, 1), bk = clamp((T - (e.L1 - 0.2)) / 0.34, 0, 1), tk = (i + 1) / 5, ext = easeOut(go) * D;
  const r = bk > 0 ? lerp(D * tk, 8.4 + i * SHR_STEP + 9, bk * bk) : Math.max(8 + i * SHR_STEP, ext * tk), w = (T < e.L0 + 0.35 ? Math.sin(tk * 7 - (T - e.t0) * 26) * 20 * (1 - go) * tk : 0) + Math.sin(tk * 5 + T * 5) * 2.4 * (1 - bk) * clamp((T - e.L0) / 0.3, 0, 1);
  const turn = smooth(clamp((T - (e.L1 - 0.52) - i * 0.035) / 0.2, 0, 1)), an = Math.atan2(uy, ux) / D2R + (go < 1 ? Math.cos(tk * 7 - (T - e.t0) * 26) * 16 * (1 - go) : 0); return { x: H.x + ux * r - uy * w, y: H.y + uy * r + ux * w, a: an + 180 * turn };
}
FX_KINDS.shrWhip = (q, e, u, dt, t) => {
  const T = e.t0 + dt, P = [0, 1, 2, 3, 4].map(i => shrWhipAt(e, i, T)), mv = T < e.L0 + 0.1 || T > e.L1 - 0.2, k = mv ? 1 : 0.55 + 0.2 * Math.sin(t * 9); let a = e.H(T); for (const p of P) { shrThread(q, a, p, t, k); a = p; }
  if (mv) P.forEach((p, i) => shrTail(q, p, shrWhipAt(e, i, T - 0.035), 64, 3)); P.forEach((p, i) => shrLoose(q, p.x, p.y, p.a, i === 4));
};

// ---------------------------------------------------------------- Close the Hand: the pieces round them, and the fingers
// piece i at T: out of the sword, round to its place in the ring, held there; then through them and out of the other side; and home
const SHR_RX = 58, SHR_RY = 20, shrRingA = (e, i, T) => (-56 + i * 72) * D2R + (T - e.t0) * 0.42;
function shrRingAt(e, i, T) {
  const th0 = shrRingA(e, i, T), B = e.B, S = e.S[i], L = e.L[i], k = smooth(clamp((T - e.t0 - i * 0.05) / 0.5, 0, 1)), hold = T > L - 0.2, th = hold ? shrRingA(e, i, L - 0.2) : th0, c = Math.cos(th), s = Math.sin(th), R = { x: B.x + c * SHR_RX, y: B.y + s * SHR_RY + 2 * Math.sin(T * 3 + i) }; let a = Math.atan2(B.y - R.y, B.x - R.x) / D2R;
  if (k < 1) { const m = Math.sin(k * Math.PI); let d = a - S.a; d -= Math.round(d / 360) * 360; return { x: lerp(S.x, R.x, k), y: lerp(S.y, R.y, k) - 46 * m, a: S.a + (d + 360 * (i % 2 ? 1 : -1)) * k, z: s, sh: 0 }; }
  if (!hold) return { x: R.x, y: R.y, a, z: s, sh: 0 };
  const pl = smooth(clamp((T - L + 0.2) / 0.12, 0, 1)), sh = clamp((T - L + 0.07) / 0.11, 0, 1), f = lerp(1 + 0.22 * pl, -1.14, sh * sh * (3 - 2 * sh)); let x = B.x + c * SHR_RX * f, y = B.y + s * SHR_RY * f + (sh >= 1 ? 2 * Math.sin(T * 3 + i) : 0);
  if (T > e.back) { const b = clamp((T - e.back - i * 0.03) / 0.36, 0, 1), H = e.E[i], kk = b * b * (3 - 2 * b); x = lerp(x, H.x, kk); y = lerp(y, H.y, kk) - 40 * Math.sin(b * Math.PI); let d = H.a - a; d -= Math.round(d / 360) * 360; a += d * kk; } return { x, y, a, z: sh > 0.5 ? -s : s, sh };
}
const shrRingDraw = front => (q, e, u, dt, t) => {
  const T = e.t0 + dt; for (let i = 0; i < 5; i++) { const p = shrRingAt(e, i, T); if ((p.z >= 0) !== front) continue; shrTail(q, p, shrRingAt(e, i, T - 0.03), 70, 3); shrLoose(q, p.x, p.y, p.a, i === 4); if (p.sh === 0 && T > e.t0 + 0.7) shrThread(q, { x: p.x + Math.cos(p.a * D2R) * 9, y: p.y + Math.sin(p.a * D2R) * 9 }, e.B, t, 0.2 + 0.5 * smooth(clamp((T - e.L[i] + 0.4) / 0.35, 0, 1))); }
  if (!front) { const on = clamp((T - e.t0 - 0.3) / 0.4, 0, 1) * (1 - clamp((T - e.back) / 0.2, 0, 1)); for (let i = 0; i < 74 * on; i++) { const a = i / 74 * TAU; if (hash2(i, Math.floor(t * 8), 3) < 0.4) continue; shrPx(q, e.B.x + Math.cos(a) * SHR_RX, e.B.y + 22 + Math.sin(a) * SHR_RY * 0.9, shrHex(3 + (i % 3))); } }
};
FX_KINDS.shrRing = shrRingDraw(true); FX_KINDS.shrRingB = shrRingDraw(false); FX_FLOOR.add('shrRingB');
// the thread from the hand to a piece, tight as that finger folds
FX_KINDS.shrStrings = (q, e, u, dt, t) => { const v = View.of(e.a.actor), T = e.t0 + dt; if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v), H = z.w(z.G.handL); for (let i = 0; i < 5; i++) { const k = clamp((T - e.L[i] + 0.24) / 0.16, 0, 1) * (1 - clamp((T - e.L[i] - 0.03) / 0.12, 0, 1)); if (k > 0) shrThread(q, H, shrRingAt(e.ring, i, T), t, k * 0.8, 8 * (1 - k)); } };

// ---------------------------------------------------------------- Which One: the two that are only night
const shrLaneAt = (lane, T, t0, adv) => lane * 17 * smooth(clamp((T - t0 - 0.6) / 0.5, 0, 1)) * (1 - smooth(clamp(((adv || 0) - 0.5) / 0.5, 0, 1)));
function shrFakeAt(e, T) {
  const a = e.a, p = Object.assign({}, poseAt(e.K, SHR_POSES, 'idle', T)), v = View.of(a.actor), S = View.strikeAt(a), go = clamp((T - e.L) / 0.5, 0, 1), x = lerp(v.u.x, S.x, p.adv) - (T > e.L ? 70 * easeOut(go) : 0), y = lerp(v.u.y, S.y, p.adv) + shrLaneAt(e.lane, T, e.t0s, p.adv);
  if (p.wl > 0.02) shrGait(p, Math.abs(v.u.x - x), ART.shroud.stride); p.eye = 0; p.T = Math.floor(T * 12) / 12; return { p, x, y, go };
}
const shrFake = (q, e, u, dt, t) => {
  const T = e.t0 + dt, z = shrFakeAt(e, T), v = View.of(e.a.actor), st = e.st || (e.st = {}), C = v.cl && v.cl.snap, key = Object.values(z.p).map(n => Math.round(n * 4)).join() + (C ? v.cl.f : ''); if (key !== e.key) { e.key = key; shrDraw(z.p, st, { cloth: C }); }
  if (z.go <= 0) { sprDraw(q, st, z.x, z.y - (z.p.jy || 0), { flip: true, alpha: clamp((T - e.t0s - 0.55) / 0.25, 0, 1), shade: 0.12 }); return; }
  // cut through the air and gone: him in strips, each sliding its own way, with stars where he was
  const n = 22, h = st.h / n; q.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const r = hash2(i, 3, e.seed), k = clamp(z.go * 1.5 - r * 0.5, 0, 1); if (k >= 1) continue; q.globalAlpha = 1 - k * 0.6; q.save(); q.translate(Math.round(z.x + (r - 0.35) * 60 * k * k), 0); q.scale(-1, 1); q.drawImage(st.c, k > 0.25 ? st.w : 0, Math.floor(i * h), st.w, Math.ceil(h), st.ox, Math.round(z.y + st.oy + i * h), st.w, Math.ceil(Math.max(1, h * (1 - k)))); q.restore(); } q.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const r = j => hash2(i, j, e.seed), k = z.go; if (r(1) < k * 0.9) continue; shrPx(q, z.x + (r(2) - 0.4) * 54 + (r(5) - 0.4) * 50 * k, z.y - r(3) * 76 - 16 * k, shrHex(0.5 + k * 4 + r(4)), r(4) < 0.2 ? 2 : 1); }
};
FX_KINDS.shrFakeB = shrFake; FX_KINDS.shrFakeF = shrFake; FX_FLOOR.add('shrFakeB');

// ---------------------------------------------------------------- Star in the Hand
FX_KINDS.shrFallS = (q, e, u, dt, t) => {          // down out of the sky, along one straight line, into his palm
  const v = View.of(e.a.actor), T = e.t0 + dt; if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v), H = z.w(z.G.handL), A = e.A, k = clamp((T - e.t0) / (e.L - e.t0), 0, 1), f = k < 0.45 ? 0 : Math.pow((k - 0.45) / 0.55, 2.2), x = lerp(A.x, H.x, f), y = lerp(A.y, H.y - 7, f), off = clamp((T - e.L) / 0.3, 0, 1), l = Math.hypot(x - A.x, y - A.y);
  if (f > 0) for (let i = 0; i < l; i++) { const b = i / l; if (b < off) continue; shrPx(q, lerp(A.x, x, b), lerp(A.y, y, b), shrHex((1 - b) * 4.5 + off * 2), b > 0.6 ? 2 : 1, 1); } if (k < 1) shrStar(q, x, y, k < 0.45 ? 15 * Math.sin(Math.min(1, k / 0.4) * Math.PI / 2) + 3 * Math.sin(t * 22) : 12, t);
};
const shrPalm = v => { const z = shrLive(v), d = shrWA(z.s, v.p.fa + 18) * D2R, H = z.w(z.G.handL); return { x: H.x + Math.cos(d) * 8, y: H.y + Math.sin(d) * 8 }; };
FX_KINDS.shrHeld = (q, e, u, dt, t) => {          // it lies in the steel hand and pulls at everything
  const v = View.of(e.a.actor), T = e.t0 + dt; if (!v || !v.p || v.p.lHx == null) return; const { x, y } = shrPalm(v), g = clamp(dt / 0.2, 0, 1) * (1 - clamp((T - e.L) / 0.05, 0, 1)), gl = Math.floor(t * 24); if (g <= 0) return;
  for (let i = 0; i < 22; i++) { const r = j => hash2(i, j, 5), k = (t * (1.6 + r(1)) + r(2)) % 1, a = r(3) * TAU + t * 1.4, R = 34 * (1 - k) * (0.6 + 0.6 * r(4)); shrPx(q, x + Math.cos(a) * R, y + Math.sin(a) * R, shrHex(4.6 - k * 4), k > 0.6 ? 2 : 1); }
  for (let i = 0; i < 7; i++) { const a = hash2(i, gl, 8) * TAU, l = (12 + 16 * hash2(i, gl, 9)) * g; for (let j = 3; j < l; j++) shrPx(q, x + Math.cos(a) * j, y + Math.sin(a) * j, shrHex(0.6 + j / l * 3.8)); }
  const R = 5.4 * g + 0.8 * Math.sin(t * 40); for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const b = Math.hypot(i, j) / R; if (b < 1.25) shrPx(q, x + i, y + j, shrHex(b < 0.7 ? 0 : b < 1 ? 1.4 : 3)); } shrStar(q, x, y, (19 + 5 * Math.sin(t * 31)) * g, t, 0.3);
};
// the road where it was dragged: a split of rose light that goes on burning
FX_KINDS.shrScore = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor), C = e.C || (e.C = []); if (v && v.p && v.p.lHx != null && T < e.T1) { const P = shrPalm(v), l = C[C.length - 1]; if (!l || Math.abs(l.x - P.x) > 1.5) C.push({ x: P.x, y: v.y + 1, t: T }); }
  for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], n = Math.max(1, Math.abs(Math.round(b.x - a.x))); for (let j = 0; j < n; j++) { const f = j / n, x = Math.round(lerp(a.x, b.x, f)), y = lerp(a.y, b.y, f) + (hash2(x >> 2, 1, 4) - 0.5) * 3, k = (T - b.t) / (e.t0 + e.life - b.t - 0.02); if (hash2(x, 2, 6) < k * 1.2 - 0.3) continue; const h = Math.max(0, 1 - (T - b.t) * 5) * 24 * (0.5 + 0.7 * bzNoise(x / 4, t * 12, 3)); shrPx(q, x, y - 1, '#0a0510', 1, 3); shrPx(q, x, y, shrHex(0.8 + k * 5 + (hash2(x, Math.floor(t * 10), 2) - 0.5))); for (let m = 1; m < h; m++) if (bzNoise(x / 2.4, (y - m) / 5 - t * 8, 7) > 0.2 + m / h * 0.5) shrPx(q, x, y - m, shrHex(0.4 + m / h * 5)); } }
};
// it lets go: not a ball of fire but the star itself, its arms out through everything, and then drawn back into one point
FX_KINDS.shrNova = (q, e, u, dt, t) => {
  const g = easeOut(clamp(dt / 0.13, 0, 1)), off = clamp((dt - 0.24) / (e.life - 0.24), 0, 1), R = e.R, arms = e.arms || (e.arms = Array.from({ length: 12 }, (_, i) => ({ a: i * 30 * D2R + (hash2(i, 1, e.seed) - 0.5) * 0.16, l: i % 3 === 0 ? (i === 6 ? 2.5 : 1.28) : 0.5 + 0.35 * hash2(i, 2, e.seed), w: i % 3 === 0 ? 1 : 0.55 })).map(A => Object.assign(A, { c: Math.cos(A.a), s: Math.sin(A.a) })));
  const y0 = Math.max(-20, Math.floor(e.y - R * 1.3)), y1 = Math.min(350, Math.ceil(e.y + R * 1.3)), x0 = Math.max(-30, Math.floor(e.x - R * 2.6)), x1 = Math.min(670, Math.ceil(e.x + R * 1.4)), core = R * 0.4 * g * (1 - off * 0.8) + 0.1;
  for (let y = y0; y <= y1; y++) {
    let run = x0, c0 = -1; for (let x = x0; x <= x1 + 1; x++) {
      let c = -1; if (x <= x1) { const dx = x - e.x, dy = y - e.y, r = Math.hypot(dx, dy); let m = 1 - r / core; if (r > 4) for (const A of arms) { const al = dx * A.c + dy * A.s; if (al <= 0) continue; const f = al / (R * A.l * g); if (f >= 1 || f < off * 1.05 - 0.05) continue; const W = R * 0.16 * A.w * Math.pow(1 - f, 1.35) * (1 - off), k = 1 - Math.abs(-dx * A.s + dy * A.c) / (W + 0.01); if (k > m) m = k; } if (m > 0) { const n = bzNoise(x / 3, y / 3 - t * 6, 9); if (m * 1.2 + n * 0.5 > 0.22 + off * 0.9) c = clamp(Math.round(4.4 - m * 4.6 - (1 - off) * 0.6 + off * 1.6 + (n - 0.5) * 1.2), 0, 6); } }
      if (c !== c0) { if (c0 >= 0) { q.fillStyle = SHX[c0]; q.fillRect(run, y, x - run, 1); } run = x; c0 = c; }
    }
  }
};
// a flat wave of it along the ground
FX_KINDS.shrWash = (q, e, u, dt) => { const R = e.R * easeOut(u); for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, n = bzNoise(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + dt * 3, 4); if (n < u * 0.75) continue; const r = R * (0.9 + 0.16 * n), h = 1 + (1 - u) * 9 * n * (Math.sin(a) > 0 ? 1 : 0.5); for (let j = 0; j < h; j++) shrPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.3 - j, shrHex(0.6 + u * 3.4 + j / h * 2.4), 2); } };

// ---------------------------------------------------------------- Between the Stars: night over everything
const SHR_STARS = Array.from({ length: 330 }, (_, i) => ({ x: -60 + 760 * hash2(i, 1, 71), y: -30 + 400 * hash2(i, 2, 71), b: hash2(i, 3, 71), p: hash2(i, 4, 71) }));
function shrStars(q, t, keep) {
  for (let i = 0; i < SHR_STARS.length; i++) { const s = SHR_STARS[i]; if (keep && !keep(s, i)) continue; const x = ((s.x - t * (2 + 3 * s.b) + 60) % 760 + 760) % 760 - 60, tw = 0.5 + 0.5 * Math.sin(t * (2 + 3 * s.p) + i); if (s.b > 0.94) { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) shrPx(q, x + a, s.y + b, tw > 0.5 ? SHX[3] : SHX[4]); if (tw > 0.6) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) shrPx(q, x + a, s.y + b, SHX[5]); } shrPx(q, x, s.y, s.b > 0.8 ? SHX[tw > 0.3 ? 0 : 2] : s.b > 0.45 ? SHX[tw > 0.4 ? 2 : 3] : tw > 0.3 ? '#8a7ec0' : '#4a4480', s.b > 0.88 ? 2 : 1); }
}
FX_KINDS.shrNight = (q, e, u, dt, t) => {
  const T = e.t0 + dt, on = clamp(dt / 0.5, 0, 1), off = clamp((T - e.out) / 0.5, 0, 1), part = on < 1 || off > 0; q.save(); if (part) {          // it comes out of the cloak, and goes back into it
    const v = View.of(e.a.actor), k = on < 1 ? on * on * (3 - 2 * on) : 1 - off * off, R = 620 * k + 8, cx = v ? v.x + 6 : 452, cy = v ? v.y - 34 : 250; q.beginPath(); const n = 72; for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = R * (0.86 + 0.2 * bzNoise(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + t * 2.4, 6) + 0.1 * (i % 2)); q.lineTo(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.8)); } q.closePath(); q.clip(); }
  q.fillStyle = SHR_NT; q.fillRect(-90, -70, 820, 500); shrStars(q, t); q.restore(); if (part) return;
  // the cut lights it, from one side to the other, and there he is, black against it
  for (const b of e.B) { const s = T - b.L; if (s < -0.02 || s > 0.3) continue; const k = clamp((s + 0.02) / 0.05, 0, 1), d = clamp((s - 0.07) / 0.23, 0, 1), h = Math.round(74 * (1 - d) * (1 - d)), cy = b.y - 34; for (let y = -h; y <= h; y++) { const f = Math.abs(y) / (h + 0.1), w = 700 * k * (1 - f * f * 0.25); q.fillStyle = shrHex(1.6 + f * 4 + d * 2.4 + (y & 1 ? 0.5 : 0)); q.fillRect(Math.round(b.x - w * 0.65), Math.round(cy + y), Math.round(w * 1.3), 1); } }
};
FX_FLOOR.add('shrNight');

// ---------------------------------------------------------------- The Answer: the look, and the one piece
FX_KINDS.shrLook = (q, e, u, dt, t) => { const v = View.of(e.u), w = View.of(e.at); if (!v || !w || !v.p || v.p.lHx == null) return; const z = shrLive(v), E = z.w(z.G.eye), B = { x: w.x, y: w.y - 26 }, g = easeOut(clamp(u / 0.35, 0, 1)), o = clamp((u - 0.55) / 0.45, 0, 1), P = { x: lerp(E.x, B.x, o), y: lerp(E.y, B.y, o) }, Z = { x: lerp(E.x, B.x, g), y: lerp(E.y, B.y, g) }; shrThread(q, P, Z, t, 0.55 * (1 - o * 0.5)); if (g >= 1) shrStar(q, B.x, B.y, 9 * Math.sin(clamp((u - 0.3) / 0.7, 0, 1) * Math.PI), t, 1); };
FX_KINDS.shrDart = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor); if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v), H = z.w(z.G.pc[4]), B = e.B, L = e.L, far = { x: B.x - 64, y: B.y + 4 };
  const at = s => { if (s <= L) { const k = clamp((s - e.t0) / (L - e.t0), 0, 1); return { x: lerp(e.A.x, B.x, k), y: lerp(e.A.y, B.y, k) }; } const a = clamp((s - L) / 0.1, 0, 1), b = clamp((s - L - 0.12) / 0.28, 0, 1), F = { x: lerp(B.x, far.x, easeOut(a)), y: lerp(B.y, far.y, a) - 60 * Math.sin(b * Math.PI) }, k = b * b * (3 - 2 * b); return { x: lerp(F.x, H.x, k), y: lerp(F.y, H.y, k) }; };
  const p = at(T), o = at(T - 0.03), l = Math.hypot(p.x - o.x, p.y - o.y), an = T < L + 0.12 || l < 1 ? Math.atan2(B.y - e.A.y, B.x - e.A.x) / D2R : Math.atan2(p.y - o.y, p.x - o.x) / D2R; shrThread(q, z.w(z.G.pc[3]), p, t, 0.6, 10 * clamp((T - L) / 0.2, 0, 1)); shrTail(q, p, o, 90, 3); shrLoose(q, p.x, p.y, an, true);
};

// ---------------------------------------------------------------- the moves
ART.shroud.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p) return; const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], y0 = av.u.y, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 31 + k * 13) & 127, tl = a.lastL + (a.tailLate || 0);
  const light = (x, y, r, t0, life, al = 0.5, col = SHR_LT) => V.lights.push({ x, y, r, col, a: al * 0.7, t0, life }), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }, hit = (b, up = 24) => { const v = V.of(b.tgt || a.target); return v ? { x: v.u.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const arc = (k, t0, T1, o) => { if (due('arc' + k, t0)) Fx.kind('shrArc', Object.assign({ a, t0, T1, tail: 0.2, life: T1 - t0 + 0.22 }, o)); }, eye = (t0, T1) => { if (due('eye' + t0.toFixed(2), t0)) Fx.kind('shrEye', { a, t0, T1, life: T1 - t0 + 0.36 }); }, open = (c, T, o) => Fx.kind('shrOpen', Object.assign({ x: c.x, y: c.y, an: 0.2 * dir, L: 42, t0: T, life: 0.46, seed: sd(T * 5) }, o));
  const leap = (at, land) => { if (due('lp', at)) { play('shrLeap', at); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 3, t0: at }); } if (due('ln', land)) { play('shrStep', land); for (const d of [-1, 1]) Fx.dust({ x: av.u.x, y: y0, dir: d, n: 3, t0: land }); } };

  if (id === 'shrWalk') {
    const L = E.L, c = hit(B[0]); eye(T0 + 1.7, T0 + 2.3); arc(1, T0 + 1.98, T0 + 2.3); if (due('sw', T0 + 2.02)) play('shrFive', T0 + 2.02); if (c && due('gl', T0 + 2.1)) Fx.kind('shrGlint', { x: c.x, y: c.y, r: 20, t0: T0 + 2.1, life: 0.16 });
    if (c && due('wt', T0 + 2.16)) Fx.kind('shrWait', { x: c.x, y: c.y, an: 0.2 * dir, L: 40, t0: T0 + 2.16, life: L - T0 - 2.16 });          // (it is there from that moment, waiting)
    SHR_CLK.forEach((d, i) => { if (due('ck' + i, L + d)) { play('shrClack', L + d, { i }); const P = shrPt(a, L + d, true), g = P.w(P.G.pc[Math.max(0, i - 1)]); Fx.sparks({ x: g.x, y: g.y, dx: 1, dy: -0.6, n: 4, speed: 70, t0: L + d, tones: SHX.slice(0, 4) }); } });
    if (c && due('cut', L)) { light(c.x, c.y, 130, L, 0.3, 0.8); shake(L, 4.4, 0.24); open(c, L, { L: 66, w: 1.4, gap: 8, life: 0.6, n: 34 }); play('shrCut', L, { big: true }); } if (a.done) leap(tl + 0.86, tl + 1.62);
  }
  if (id === 'shrReach') {
    const c = hit(B[0]), s = T0 + 0.87; eye(T0 + 0.76, T0 + 1); if (due('dr', T0 + 0.2)) play('shrDrawS', T0 + 0.2); arc(1, T0 + 0.72, s, { tail: 0.14 });
    if (c && due('wh', s)) { const L0 = B[0].L, L1 = B[1].L; Fx.kind('shrWhip', { a, H: T => { const P = shrPt(a, T); return P.w(P.G.grip); }, B: { x: c.x, y: c.y }, L0, L1, t0: s, life: L1 + 0.32 - s }); play('shrFive', s, { far: true }); play('shrHum', L0 + 0.05, { dur: L1 - L0 - 0.3 }); play('shrPull', L1 - 0.24); }
    B.forEach((b, i) => { if (c && live(i) && due('h' + i, b.L)) { open(c, b.L, { an: i ? -0.06 : 0.06, L: 36 + 12 * i, gap: 4, w: 0.9 + 0.3 * i }); light(c.x, c.y, 90, b.L, 0.22, 0.7); shake(b.L, 1.8 + i); play('shrCut', b.L, { i }); } }); for (let i = 0; i < 5; i++) if (due('sh' + i, E.L + 0.1 + i * 0.045)) play('shrClack', E.L + 0.1 + i * 0.045, { i });
  }
  if (id === 'shrHand') {
    const c = hit(B[0]), s = T0 + 0.63, L = B.map(b => b.L), back = E.L + 0.5; if (due('dr', T0 + 0.1)) play('shrDrawS', T0 + 0.1);
    if (c && due('go', s)) { const P = shrPt(a, s - 0.005, true), S = P.G.pc.map(k => ({ ...P.w(k), a: shrWA(P.s, k.a) })), G = shrRig(SHR_POSES.shHdG), En = G.pc.map(k => ({ x: av.u.x + P.s * k.x, y: y0 + k.y, a: shrWA(P.s, k.a) })), ring = { a, B: { x: c.x, y: c.y }, S, E: En, L, back, t0: s, life: back + 0.46 - s }; Fx.kind('shrRing', ring); Fx.kind('shrRingB', ring); Fx.kind('shrStrings', { a, ring, L, t0: s, life: back - s }); play('shrLet', s); play('shrHum', s + 0.4, { dur: E.L - s - 0.5, low: true }); }
    B.forEach((b, i) => { if (due('fg' + i, b.L - 0.16)) play('shrFinger', b.L - 0.16, { i }); if (c && live(i) && due('h' + i, b.L)) { const th = shrRingA({ t0: s }, i, b.L - 0.2), big = i === 4; Fx.kind('shrOpen', { x: c.x, y: c.y, an: Math.atan2(Math.sin(th) * SHR_RY, Math.cos(th) * SHR_RX), L: big ? 70 : 40, gap: big ? 5 : 2.2, w: big ? 1.5 : 0.8, n: big ? 30 : 10, t0: b.L, life: big ? 0.6 : 0.34, seed: sd(i) }); light(c.x, c.y, big ? 150 : 70, b.L, 0.26, 0.7); shake(b.L, big ? 4.2 : 1.3); play('shrCut', b.L, { i, big }); } });
    for (let i = 0; i < 5; i++) if (due('bk' + i, back + 0.36 + i * 0.03)) play('shrClack', back + 0.36 + i * 0.03, { i });
  }
  if (id === 'shrWhich' && a.shrW) {
    const W = a.shrW; if (W.lane == null) W.lane = [[-1, 0, 1], [-1, 1, 0], [0, -1, 1], [0, 1, -1], [1, -1, 0], [1, 0, -1]][sd(3) % 6];
    if (due('sp', T0 + 0.55)) { play('shrPart', T0 + 0.55); Fx.kind('shrMotes', { x: av.x, y: y0 - 36, w: 40, h: 60, n: 40, up: 20, sp: 90, t0: T0 + 0.6, life: 0.9, seed: 5 }); light(av.x, y0 - 36, 110, T0 + 0.55, 0.4, 0.5); }
    W.slot.forEach((L, i) => {
      const me = i === W.real, c = hit(B[0]); if (!me && due('fk' + i, T0 + 0.5)) { const K = shrWhichKeys(L, T0).map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })); K.move = a.move; Fx.kind(W.lane[i] < W.lane[W.real] ? 'shrFakeB' : 'shrFakeF', { a, K, L, lane: W.lane[i], t0s: T0, t0: T0 + 0.5, life: L + 0.05 - T0, seed: sd(i) }); }
      if (due('ds' + i, L - 0.24)) play('shrLeap', L - 0.24, { low: true }); if (due('sw' + i, L - 0.07)) play('shrFive', L - 0.07, { thin: !me }); if (!me && due('gn' + i, L)) { play('shrGone', L); if (c) Fx.kind('shrMotes', { x: c.x, y: c.y, w: 40, n: 24, up: 30, sp: 120, t0: L, life: 0.6, seed: sd(i) }); }
    });
    const L = E.L, c = hit(B[0]); eye(L - 1.1, L + 0.3); arc(1, L - 0.12, L + 0.2); if (c && live(0) && due('h', L)) { open(c, L, { L: 56, w: 1.3, gap: 7, n: 26 }); light(c.x, c.y, 120, L, 0.3, 0.8); shake(L, 4, 0.22); play('shrCut', L, { big: true }); } if (a.done) leap(tl + 0.64, tl + 1.24);
  }
  if (id === 'shrStar') {
    const L = E.L, c = hit(B[0]), s = T0 + 0.42, ct = T0 + 1.04; if (due('fl', s)) { Fx.kind('shrFallS', { a, A: { x: av.u.x + 96, y: 8 }, L: ct, t0: s, life: ct - s + 0.3 }); play('shrTwinkle', s); play('shrComing', ct - 0.36); } if (due('ct', ct)) { Fx.kind('shrHeld', { a, L: L + 0.02, t0: ct, life: L - ct + 0.07 }); play('shrCatch', ct); light(av.u.x - 10, y0 - 84, 190, ct, 0.5, 0.9); shake(ct, 2.4); play('shrBurn', ct, { dur: L - ct }); }
    for (let i = 0; i < 8; i++) { const T = ct + 0.1 + i * (L - ct - 0.1) / 8; if (due('lg' + i, T)) { const H = shrPalm(av); light(H.x, H.y, 110, T, 0.2, 0.75); } } if (due('sc', T0 + 1.5)) Fx.kind('shrScore', { a, T1: L, t0: T0 + 1.5, life: 2.4 }); if (due('rn', T0 + 1.62)) { play('shrRush', T0 + 1.62); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 6, t0: T0 + 1.62 }); } eye(T0 + 1.6, L + 0.1);
    if (c && due('nv', L)) { Fx.kind('shrNova', { x: c.x, y: c.y, R: 96, t0: L, life: 0.75, seed: 5 }); Fx.kind('shrWash', { x: c.x, y: c.fy, R: 130, t0: L + 0.02, life: 0.5 }); Fx.kind('shrMotes', { x: c.x, y: c.y, w: 60, h: 50, n: 70, up: 80, sp: 230, t0: L + 0.06, life: 1.2, seed: 7 }); Fx.kind('pgCrack', { x: c.x + 18, y: c.fy + 2, dir, len: 96, n: 5, w: 3, t0: L, life: 1.6, seed: 4 }); light(c.x, c.y, 300, L, 0.5, 1); light(c.x, c.y, 180, L + 0.1, 0.6, 0.7); shake(L, 7, 0.42); play('shrNova', L); } if (a.done) leap(tl + 0.97, tl + 1.57);
  }
  if (id === 'shrDark') {
    const s = T0 + 0.64, out = E.L + 1; if (due('nt', s)) { Fx.kind('shrNight', { a, out, B: B.map(b => { const c = hit(b); return { L: b.L, x: c.x, y: c.fy }; }), t0: s, life: out + 0.5 - s }); play('shrNightS', s); }
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (due('bh' + i, L - 0.5)) play('shrBreath', L - 0.5); arc('d' + i, L - 0.1, L + 0.18); eye(L - 0.1, L + 0.24); if (due('sw' + i, L - 0.06)) play('shrFive', L - 0.06); if (c && live(i) && due('h' + i, L)) { open(c, L, { L: 50, w: 1.1, an: [0.2, -0.28, 0.05][i] * dir }); shake(L, 2.8 + i * 0.6, 0.2); light(c.x, c.y, 130, L, 0.3, 0.8); play('shrCut', L, { i, big: i === B.length - 1 }); } }); if (due('bk', out)) play('shrNightS', out, { back: true });
  }
  if (id === 'shrAnswer') {
    const L = E.L, c = hit(B[0]), s = T0 + 0.63; if (due('lk', T0 + 0.12)) { Fx.kind('shrLook', { u: a.actor, at: a.target, t0: T0 + 0.12, life: 0.44 }); play('shrSee', T0 + 0.12); } arc(1, T0 + 0.5, s + 0.02, { tail: 0.14 }); if (c && due('dt', s)) { const P = shrPt(a, s), A = P.w(P.G.pc[4]); Fx.kind('shrDart', { a, A, B: { x: c.x, y: c.y }, L, t0: s, life: L + 0.42 - s }); play('shrFive', s, { thin: true }); }
    if (c && live(0) && due('h', L)) { open(c, L, { an: 0.05, L: 44, gap: 2.4, w: 1 }); light(c.x, c.y, 90, L, 0.24, 0.7); shake(L, 2.6); play('shrCut', L); } if (due('cl', L + 0.42)) play('shrClack', L + 0.42, { i: 4 });
  }
  if (this.actFx2) this.actFx2(V, a, t, due, dir, { light, shake, hit, arc, eye, open, leap, play, live, sd, E, B, T0, y0, tl, av });
};

// ---------------------------------------------------------------- his eye on someone, the camera, and the lanes of Which One
const shrWin = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
{
  const on0 = View.on;
  View.on = function (e) { const r = on0.call(this, e); if (e.type === 'shrLook' && e.at) { const t = e.t == null ? this.F.t : e.t; Fx.kind('shrLook', { u: e.unit, at: e.at, t0: t + 0.1, life: 0.6 }); Sfx.play('shrSee', 0.1, { soft: true }); } return r; };
  const win = shrWin, R0 = View.rate0, A = ART.shroud;
  A.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced') return null; if (A.cineCam2) { const r = A.cineCam2(V, a, t, c); if (r) return r; } const s = t - a.t0, v = V.of(a.actor), w = V.of(a.target); if (!v || !w || !a.blows.length) return null; const L = a.blows[a.blows.length - 1].L - a.t0, f = (k, x, y, z) => (k <= 0 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) });
    if (a.id === 'shrWalk') return f(win(s, 1.5, L + 0.12, 0.7, 0.5), (v.x + w.u.x) / 2, w.u.y - 40, 1.9 + 0.25 * smooth(clamp((s - 2.4) / 0.8, 0, 1)));
    if (a.id === 'shrHand') return f(win(s, 1, L + 0.1, 0.6, 0.5) * 0.8, lerp(w.u.x, v.x, 0.42), w.u.y - 44, 1.4);
    if (a.id === 'shrDark') return f(win(s, 0.5, L + 1.2, 0.5, 0.5), 320, 180, 1); return null;
  };
  A.cineDark = function (V, a, t) { if (A.cineDark2) { const r = A.cineDark2(V, a, t); if (r) return r; } const s = t - a.t0, L = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 0; return a.id === 'shrWalk' ? 0.5 * win(s, 1.6, L, 0.6, 0.12) : a.id === 'shrHand' ? 0.4 * win(s, 0.7, L, 0.5, 0.2) : a.id === 'shrStar' ? 0.42 * win(s, 0.4, L - 0.04, 0.4, 0.3) : a.id === 'shrWhich' ? 0.3 * win(s, 0.4, L, 0.4, 0.2) : 0; };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || !shrIs(a.actor) || Settings.motion === 'reduced') return r; const s = t - a.t0; let k = 1; if (a.id === 'shrWalk') k = lerp(1, 0.3, win(s, 2.02, 2.14, 0.04, 0.08)); else if (a.id === 'shrStar') { const l = a.blows[0].L - a.t0; k = lerp(1, 0.28, win(s, l + 0.01, l + 0.08, 0.02, 0.1)); } else if (A.rate2) k = A.rate2(a, s, t); return r * k; };
  const lane = (v, t) => { const a = View.F && View.F.act; if (!a || a.id !== 'shrWhich' || a.actor !== v.u || !a.shrW || !a.shrW.lane || t >= a.blows[0].L) return null; return { x: v.x, y: v.y + shrLaneAt(a.shrW.lane[a.shrW.real], t, a.t0, poseAt(actionKeys(a), SHR_POSES, 'idle', View.dispTime(a, t)).adv), up: 0 }; };
  const hook = () => { if (View.posHook && View.posHook.shr) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || lane(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.shr = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
}

// ---------------------------------------------------------------- sounds: the five pieces, cloth, and a lot of quiet
Object.assign(SOUNDS, {
  shrStep(S, t) { S.thump(t, { f0: 120, f1: 55, dur: 0.07, gain: 0.12 }); S.burst(t, { dur: 0.015, f: 2300, q: 2, gain: 0.03 }); S.noise(t + 0.03, 0.16, { filter: 'bandpass', f0: 900, f1: 500, gain: 0.03, attack: 0.05 }); },
  shrClack(S, t, o = {}) { const i = o.i || 0, k = 1 + 0.06 * i, g = i === 4 ? 1.5 : 1; S.burst(t, { dur: 0.018, f: 3200 * k, q: 1.6, gain: 0.17 * g }); S.tone(t, i === 4 ? 0.9 : 0.16, { type: 'triangle', f0: 1480 * k, f1: 1470 * k, gain: 0.05 * g, attack: 0.001 }); S.thump(t, { f0: 260, f1: 140, dur: 0.05, gain: 0.16 * g }); if (i === 4) for (const f of [2217, 2960]) S.tone(t, 1.1, { type: 'sine', f0: f, f1: f, gain: 0.022, attack: 0.002 }); },
  shrDrawS(S, t) { S.scrape(t, { dur: 0.34, f0: 1500, f1: 2900, q: 3.4, gain: 0.055, flutter: 18 }); S.tone(t + 0.1, 0.5, { type: 'sine', f0: 2960, f1: 2960, gain: 0.016, attack: 0.1 }); },
  shrFive(S, t, o = {}) { const n = o.thin ? 2 : 5; for (let i = 0; i < n; i++) S.swish(t + i * 0.016, { dur: 0.17 + i * 0.015, f0: 700 + 260 * i, fp: 2600 + 420 * i, f1: 900 + 200 * i, q: 1.5, gain: 0.13, peak: 0.4 }); if (o.far) S.swish(t, { dur: 0.36, f0: 300, fp: 1500, f1: 420, q: 0.8, gain: 0.26, peak: 0.45 }); },
  shrCut(S, t, o = {}) { const g = o.big ? 1.4 : 1, k = 1 + 0.07 * (o.i || 0); S.burst(t, { dur: 0.02, f: 4200 * k, q: 1.1, gain: 0.2 * g }); S.noise(t, o.big ? 0.5 : 0.26, { filter: 'highpass', f0: 3600, f1: 1800, gain: 0.1 * g, attack: 0.002 }); S.thump(t, { f0: 170, f1: 40, dur: o.big ? 0.4 : 0.18, gain: 0.34 * g }); for (const f of [1760, 2637]) S.tone(t, o.big ? 0.8 : 0.4, { type: 'triangle', f0: f * k, f1: f * k * 0.99, gain: 0.026 * g, attack: 0.001 }); },
  shrHum(S, t, o = {}) { const d = o.dur || 0.8, k = o.low ? 0.5 : 1; for (const [f, g] of [[440, 0.03], [659, 0.022], [663, 0.022]]) S.tone(t, d, { type: 'sine', f0: f * k, f1: f * k * 1.02, gain: g, attack: d * 0.4 }); },
  shrPull(S, t) { S.swish(t, { dur: 0.3, f0: 1900, fp: 900, f1: 260, q: 0.9, gain: 0.28, peak: 0.6 }); S.tone(t, 0.24, { type: 'triangle', f0: 300, f1: 1200, gain: 0.05, attack: 0.1 }); },
  shrLet(S, t) { for (let i = 0; i < 5; i++) { S.tone(t + i * 0.05, 0.6, { type: 'sine', f0: 1480 * (1 + i * 0.12), f1: 1480 * (1 + i * 0.12), gain: 0.028, attack: 0.004 }); S.swish(t + i * 0.05, { dur: 0.4, f0: 400, fp: 1400, f1: 700, q: 1.2, gain: 0.08, peak: 0.5 }); } },
  shrFinger(S, t, o = {}) { S.burst(t, { dur: 0.012, f: 2400 + 180 * (o.i || 0), q: 3, gain: 0.12 }); S.tone(t, 0.12, { type: 'triangle', f0: 520 + 60 * (o.i || 0), f1: 480, gain: 0.04, attack: 0.001 }); },
  shrPart(S, t) { S.swish(t, { dur: 0.6, f0: 300, fp: 800, f1: 240, q: 0.8, gain: 0.24, peak: 0.4 }); for (const f of [196, 207]) S.tone(t, 0.9, { type: 'sine', f0: f, f1: 185, gain: 0.065, attack: 0.1 }); },
  shrGone(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 1600, f1: 300, gain: 0.12, attack: 0.01 }); S.tone(t, 0.4, { type: 'sine', f0: 880, f1: 220, gain: 0.03, attack: 0.01 }); },
  shrLeap(S, t, o = {}) { S.thump(t, { f0: 120, f1: 50, dur: 0.1, gain: 0.18 }); S.swish(t, { dur: o.low ? 0.24 : 0.6, f0: 220, fp: 900, f1: 260, q: 0.7, gain: 0.2, peak: 0.4 }); },
  shrTwinkle(S, t) { for (const [f, d] of [[2093, 0], [3136, 0.12], [4186, 0.24]]) S.tone(t + d, 0.8, { type: 'sine', f0: f, f1: f, gain: 0.026, attack: 0.01 }); },
  shrComing(S, t) { S.tone(t, 0.36, { type: 'sine', f0: 3200, f1: 900, gain: 0.05, attack: 0.2 }); S.noise(t, 0.36, { filter: 'bandpass', f0: 5000, f1: 1600, gain: 0.07, attack: 0.28 }); },
  shrCatch(S, t) { S.thump(t, { f0: 200, f1: 44, dur: 0.26, gain: 0.36 }); for (const f of [1046, 1568, 2093]) S.tone(t, 0.9, { type: 'triangle', f0: f, f1: f, gain: 0.035, attack: 0.002 }); S.noise(t, 0.3, { filter: 'highpass', f0: 4000, f1: 2200, gain: 0.09, attack: 0.003 }); },
  shrBurn(S, t, o = {}) { const d = o.dur || 1; S.tone(t, d, { type: 'sawtooth', f0: 110, f1: 220, gain: 0.03, attack: 0.1 }); for (let i = 0; i < d * 30; i++) S.burst(t + d * Math.random(), { dur: 0.012, f: 3000 + 2600 * Math.random(), q: 3, gain: 0.05 }); S.tone(t, d, { type: 'sine', f0: 1046, f1: 1568, gain: 0.03, attack: d * 0.6 }); },
  shrRush(S, t) { S.thump(t, { f0: 140, f1: 46, dur: 0.14, gain: 0.3 }); S.swish(t, { dur: 0.46, f0: 260, fp: 1700, f1: 800, q: 0.8, gain: 0.32, peak: 0.8 }); S.scrape(t, { dur: 0.42, f0: 900, f1: 2200, q: 2, gain: 0.06, flutter: 50 }); },
  shrNova(S, t) { S.thump(t, { f0: 180, f1: 24, dur: 0.8, gain: 0.6 }); S.burst(t, { dur: 0.05, f: 2600, q: 0.7, gain: 0.34 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 4200, f1: 200, gain: 0.34, attack: 0.003 }); for (const [f, d] of [[1046, 0], [1568, 0.04], [2093, 0.08], [3136, 0.14]]) S.tone(t + d, 1.4, { type: 'triangle', f0: f, f1: f * 0.99, gain: 0.034, attack: 0.002 }); },
  shrNightS(S, t, o = {}) { S.noise(t, 0.7, { filter: 'lowpass', f0: o.back ? 200 : 900, f1: o.back ? 1000 : 120, gain: 0.22, attack: 0.2 }); S.tone(t, o.back ? 0.7 : 1.6, { type: 'sine', f0: 73, f1: 65, gain: 0.12, attack: 0.2 }); },
  shrBreath(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 700, f1: 1300, q: 1.4, gain: 0.05, attack: 0.22 }); },
  shrSee(S, t, o = {}) { const g = o.soft ? 0.6 : 1; S.tone(t, 0.5, { type: 'sine', f0: 1975, f1: 1975, gain: 0.04 * g, attack: 0.004 }); S.tone(t, 0.7, { type: 'sine', f0: 987, f1: 980, gain: 0.03 * g, attack: 0.02 }); },
});
