'use strict';
// THE SHROUDED MAN, THE SECOND HALF: the change, the winged moves, The Last Star, how he comes and how he falls.
// (moves: shroud-moves.js; body: shroud.js; the moves on foot and everything shared: shroud-fx.js)

const SHR_V = ['#05040c', '#100d2c', '#1c1748', '#302464', '#553178', '#873f7c'];
// a feather of the wing on its own: night, its end lit. (x, y) its point, an (stage degrees) the way it points
function shrQuill(q, x, y, an, L, lit = 1, al = 1) {
  const c = Math.cos(an * D2R), s = Math.sin(an * D2R); q.globalAlpha = al; for (let i = 0; i <= L; i += 0.7) { const f = i / L, W = L / 8.5, w = f < 0.25 ? f / 0.25 * W : W * Math.pow(1 - (f - 0.25) / 0.75, 0.6); for (let j = -w; j <= w; j += 0.8) shrPx(q, x - c * i - s * j, y - s * i + c * j, lit > 0.4 && f < 0.2 ? SHX[f < 0.1 ? 0 : f < 0.15 ? 1 : 2] : Math.abs(j) > w - 0.9 ? (j < 0 ? SHX[lit > 0.4 ? (f < 0.6 ? 2 : 3) : 5] : SHR_V[4]) : Math.abs(j) < 0.5 ? SHR_V[1] : SHR_V[f < 0.5 ? 4 : 3]); } q.globalAlpha = 1;
}
const shrRootOf = v => { const z = shrLive(v); return z.w(z.G.root); };

// ---------------------------------------------------------------- the change
// the light goes, from the top of the sky down. e: full, out (times), low (how dark the ground goes)
FX_KINDS.shrCurtain = (q, e, u, dt) => {
  const T = e.t0 + dt, k = clamp(dt / (e.full - e.t0), 0, 1), off = clamp((T - e.out) / 0.7, 0, 1), y1 = lerp(-30, 214, k * k * (3 - 2 * k)); q.globalAlpha = 1 - off; q.fillStyle = SHR_V[0]; q.fillRect(-80, -60, 800, y1 + 60); if (k > 0.6) Stage.shrOff = true;
  for (let x = -80; x < 720; x += 2) { const h = 34 * bzNoise(x / 26, dt * 1.4, 5) + 10 * bzNoise(x / 6, dt * 2, 7); q.fillRect(x, Math.round(y1), 2, Math.round(h * (k < 1 ? 1 : 0))); } q.globalAlpha = (1 - off) * (e.low || 0.8) * k; q.fillRect(-80, 214, 800, 200); q.globalAlpha = 1;
};
FX_FLOOR.add('shrCurtain');
// the five pieces: out of his hand, down, still; shaking; up on their points; and into his back, one after another. The last is his again
const SHR_IN = [2.83, 3.11, 3.39, 3.67];
function shrDropAt(e, i, T) {
  const s = T - e.t0, S = e.S[i], side = [-1, 1, -1, 1, 1][i], X = e.x + [-34, 20, -62, 50, -14][i], Y = e.y + [2, 5, -4, -2, 8][i], f = 0.34 + 0.05 * i, la = [186, 8, 174, -6, 190][i]; let x, y, a;
  if (s < f) { const k = s / f; x = lerp(S.x, X, k); y = lerp(S.y, Y - 2, k * k); a = S.a + (la - S.a) * k * 0.8; } else { const b = s - f, k = clamp(b / 0.22, 0, 1), j = clamp((b - 0.22) / 0.14, 0, 1); x = X + side * 3 * k; y = Y - 2 - 9 * Math.sin(k * Math.PI) - 3 * Math.sin(j * Math.PI); a = lerp(S.a + (la - S.a) * 0.8, la, k); }
  const w = e.t0 + 0.98, up = smooth(clamp((T - w - 0.3 - i * 0.05) / 0.42, 0, 1)), sh = T > w ? clamp((T - w) / 0.3, 0, 1) * (1 - up) : 0; x += sh * Math.sin(T * 70 + i * 2) * 1.1; y += sh * Math.cos(T * 61 + i) * 0.7;
  if (up > 0) { let d = -90 - a; d -= Math.round(d / 360) * 360; a += d * up; y = lerp(y, Y - 30 - 4 * Math.sin(T * 4 + i), up); } const to = i < 4 ? e.T0 + SHR_IN[i] : e.T0 + 4.86, g = clamp((T - to + (i < 4 ? 0.15 : 0.22)) / (i < 4 ? 0.15 : 0.22), 0, 1); return { x, y, a, g, to };
}
FX_KINDS.shrDrops = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor); if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v); for (let i = 0; i < 5; i++) { const p = shrDropAt(e, i, T); if (p.g >= 1) continue; let { x, y, a } = p; const H = i < 4 ? z.w(z.G.root) : z.w(z.G.handL), at = g => ({ x: lerp(x, H.x + (i < 4 ? 0 : -14), g * g), y: lerp(y, H.y, g * g) - 16 * Math.sin(g * Math.PI) });
    if (p.g > 0) { const P = at(p.g), O = at(Math.max(0, p.g - 0.2)); shrTail(q, P, O, 60, 4); let d = Math.atan2(H.y - P.y, H.x - P.x) / D2R - a; d -= Math.round(d / 360) * 360; a += d * Math.min(1, p.g * 3); x = P.x; y = P.y; } shrLoose(q, x, y, a, i === 4); if (T > e.t0 + 1 && hash2(i, Math.floor(t * 14), 5) < 0.4) shrPx(q, x + 10 * Math.cos(a * D2R), y + 10 * Math.sin(a * D2R), SHX[0], 2, 2); }
};
// the wing as it opens: a fan of night from one side of the sky to the other, and every star in it
FX_KINDS.shrBig = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = View.of(e.a.actor); if (!v || !v.p || v.p.lHx == null) return; const S = shrRootOf(v), o = clamp(dt / 0.34, 0, 1), k = 1 - Math.pow(1 - o, 3), bk = clamp((T - e.out) / 0.7, 0, 1), c = bk * bk * (3 - 2 * bk), R = lerp(lerp(60, 720, k), 100, c), N = 17, a0 = lerp(lerp(-62, -176, k), -62, c), a1 = lerp(lerp(-40, 34, k), 60, c) + 3 * Math.sin(t * 2), F = [];
  for (let i = 0; i < N; i++) { const f = i / (N - 1), an = lerp(a0, a1, f) * D2R, L = R * (1 - 0.3 * Math.pow(f, 1.6)) * (0.96 + 0.07 * hash2(i, 1, 9)), w = Math.abs(a1 - a0) / N * 0.62 * D2R * L * 0.62, cx = Math.cos(an), sx = Math.sin(an), P = (r, b) => ({ x: S.x + cx * r - sx * b, y: S.y + sx * r + cx * b }); F.push({ A: P(L * 0.62, -w), B: P(L * 0.94, -w * 0.8), T: P(L, w * 0.1), C: P(L * 0.9, w), D: P(L * 0.6, w) }); }
  const path = (f, g) => { g.moveTo(S.x, S.y); g.quadraticCurveTo((S.x + f.A.x * 2) / 3, (S.y + f.A.y * 2) / 3, f.A.x, f.A.y); g.quadraticCurveTo(f.B.x, f.B.y, f.T.x, f.T.y); g.quadraticCurveTo(f.C.x, f.C.y, f.D.x, f.D.y); g.lineTo(S.x, S.y); };
  q.save(); q.globalAlpha = 1 - clamp((bk - 0.8) / 0.2, 0, 1); q.beginPath(); for (const f of F) path(f, q); q.save(); q.clip(); shrStars(q, t); q.globalCompositeOperation = 'lighter'; q.fillStyle = '#0c0820'; q.fillRect(-90, -70, 820, 500); q.restore();
  q.lineWidth = 1; for (const f of F) { q.strokeStyle = 'rgba(5,4,12,0.8)'; q.beginPath(); path(f, q); q.stroke(); const m = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }); for (const [A, B, C] of [[f.A, f.B, f.T], [f.T, f.C, f.D]]) { const n = Math.ceil(Math.hypot(A.x - C.x, A.y - C.y) * 1.1); for (let i = 0; i < n; i++) { const g = i / n, h = C === f.T ? g : 1 - g; if (h < 0.5) continue; const P = m(m(A, B, g), m(B, C, g), g); if (P.x < -20 || P.x > 660 || P.y < -20 || P.y > 380) continue; shrPx(q, P.x, P.y, SHX[h > 0.9 ? 0 : h > 0.8 ? 1 : h > 0.66 ? 3 : 4], h > 0.8 ? 2 : 1, h > 0.8 ? 2 : 1); } } }
  q.restore(); if (k > 0.5 && bk < 0.5) Stage.shrOff = true;
};
FX_FLOOR.add('shrBig');
// feathers coming off: let go one after another, turning as they fall (or, up < 0, rise)
FX_KINDS.shrShed = (q, e, u, dt) => { for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), s = dt - z(1) * e.spr; if (s < 0) continue; const l = 1.1 + 1.1 * z(2), k = s / l; if (k > 1) continue; const x = e.x + (z(3) - 0.5) * e.w + Math.sin(s * 3 + i) * 9 + (z(6) - 0.5) * 40 * s, y = e.y + (z(4) - 0.5) * e.h + (e.up || 26) * s * (0.6 + 0.8 * z(5)); if (k < 0.6) shrQuill(q, x, y, 90 + 60 * Math.sin(s * 2.6 + i * 2), 6 + 5 * z(7), 1 - k, 1); else for (let j = 0; j < 4; j++) if (hash2(i, j, 8) > (k - 0.6) / 0.4) shrPx(q, x + (hash2(i, j, 9) - 0.5) * 14 * k, y - j * 2, SHX[clamp(Math.round(1 + (k - 0.6) * 9), 0, 5)]); } };

// on his knees: the feathers of the wing come away one at a time, from no one place, and go up, and are stars, and go out
FX_KINDS.shrLose = (q, e, u, dt) => { const o = shrWingO({ wg: 1, wf: 0 }); for (let n = 0; n < 15; n++) { const s = dt - shrLoseAt(n) * SHR_LOSE; if (s < 0 || s > 1.7) continue; const v = (n + 0.5) / 15, a = (lerp(o.a0, o.a1, v) + o.bend * 0.6) * D2R, c = Math.cos(a) * e.d, z = Math.sin(a), k = s / 1.7; for (const R of [0.62, 0.94]) { const h = hash2(n, R * 50, 4), x = e.P.x + c * o.R * R + Math.sin(s * 2.4 + n) * 7 * s + 26 * (h - 0.5) * s, y = e.P.y + z * o.R * R - (12 + 34 * h) * s - 16 * s * s, an = Math.atan2(z, c) / D2R + 70 * (h - 0.5) * s * 2; if (k < 0.45) shrQuill(q, x, y, an, 26 * (1 - 0.3 * k), 1); else for (let i = 0; i < 22; i++) { const g = (k - 0.45) / 0.55, z = m => hash2(n * 9 + i, m, R * 9); if (z(1) < g * 0.95) continue; const b = 26 * z(2), w = (z(3) - 0.5) * (4 + 26 * g), y1 = y - 22 * g * z(4); shrPx(q, x - Math.cos(an * D2R) * b - Math.sin(an * D2R) * w, y1 - Math.sin(an * D2R) * b + Math.cos(an * D2R) * w, SHX[clamp(Math.floor(g * 4 + z(5) * 2.5), 0, 5)], z(6) < 0.14 ? 2 : 1, z(6) < 0.14 ? 2 : 1); } } } };

// ---------------------------------------------------------------- Night Falls: the feathers over all of them
// e: root, t1 (when they are let go), B: [{ L, x, y }]. n to each blow, and some that only fall
FX_KINDS.shrHang = (q, e, u, dt, t) => {
  const T = e.t0 + dt, nB = e.B.length, PER = 15, N = PER * nB + 22; for (let i = 0; i < N; i++) {
    const r = j => hash2(i, j, 77), g = i < PER * nB ? i % nB : -1, out = smooth(clamp((dt - r(1) * 0.12) / 0.42, 0, 1)), hx = g < 0 ? -10 + 660 * r(2) : e.B[g].x + (r(2) - 0.5) * 210 + 30 * (r(8) - 0.5), hy = 30 + 122 * r(3) + (g < 0 ? -10 : 0), L = g < 0 ? e.B[Math.floor(r(4) * nB)].L + 0.1 + 0.3 * r(5) : e.B[g].L - 0.05 + 0.1 * r(5), bob = 2.5 * Math.sin(T * 2.2 + i);
    const gx = g < 0 ? hx + (r(6) - 0.5) * 20 : e.B[g].x + (r(6) - 0.5) * 46, gy = g < 0 ? 220 + 110 * r(7) : e.B[g].y + (r(7) - 0.6) * 18, dr = 0.17; let x = lerp(e.root.x, hx, out), y = lerp(e.root.y, hy, out) + bob * out - 30 * Math.sin(out * Math.PI), an = 90 + (1 - out) * 420 * (r(4) < 0.5 ? 1 : -1), len = 19 + 8 * r(9);
    const aim = Math.atan2(gy - hy, gx - hx) / D2R, tn = smooth(clamp((T - L + 0.62) / 0.3, 0, 1)); an = lerp(an, aim, tn); const pl = smooth(clamp((T - L + 0.36) / 0.16, 0, 1)); x -= Math.cos(aim * D2R) * 9 * pl; y -= Math.sin(aim * D2R) * 9 * pl;
    const f = clamp((T - L + dr) / dr, 0, 1); if (f > 0) { const X = lerp(x, gx, f), Y = lerp(y, gy, f); if (f < 1 || T < L + 0.07) { const o = { x: lerp(x, gx, Math.max(0, f - 0.5)), y: lerp(y, gy, Math.max(0, f - 0.5)) }; shrTail(q, { x: X, y: Y }, o, 70, 2); } x = X; y = Y; an = aim; }
    const dead = clamp((T - L - 0.35 - 0.3 * r(5)) / 0.4, 0, 1); if (dead >= 1) continue; if (dead <= 0) shrQuill(q, x, y, an, len, 1, out < 0.1 ? 0.5 : 1); else for (let j = 0; j < 7; j++) if (hash2(i, j, 5) > dead) { const b = j / 7 * len; shrPx(q, x - Math.cos(an * D2R) * b + (hash2(i, j, 6) - 0.5) * 12 * dead, y - Math.sin(an * D2R) * b - 16 * dead * hash2(i, j, 7), SHX[clamp(Math.round(1 + dead * 4), 0, 5)]); }
  }
};

// ---------------------------------------------------------------- Twice: the night sky in his shape, as tall as the stage
const SHR_GK = 3.4, SHR_GD = 0.8;          // (how many times his size; how long after him it moves)
const shrCv = n => { const a = shrCv[n] || (shrCv[n] = document.createElement('canvas')); if (a.width !== 720) { a.width = 720; a.height = 420; } const g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, 720, 420); return [a, g]; };
// p his pose, (x, y) where the giant stands; up 0 to 1 how far it has stood up; dark: only its edge, its eye and the sword
function shrGiant(q, p, x, y, t, up, al, dark) {
  const K = SHR_GK, st = shrGiant.st || (shrGiant.st = {}), key = Object.keys(p).map(k => (k === 'T' || k === 'sx' || k === 'sy' ? 0 : Math.round(p[k] * 2))).join(); p = Object.assign({}, p, { eye: 0, dk: 0, ln: dark ? p.ln : 5, T: 0 }); if (key !== shrGiant.key) { shrGiant.key = key; shrDraw(p, st, {}); } if (!st.w) return;
  const [mc, m] = shrCv('m'), jy = p.jy || 0; m.translate(40, 30); m.save(); m.translate(x, y - jy * K); m.scale(-K, K); m.imageSmoothingEnabled = true; for (let i = 0; i < 4; i++) m.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); m.restore();
  if (up < 1) { m.globalCompositeOperation = 'destination-out'; for (let X = -40; X < 680; X += 3) { const h = lerp(330, -60, up) + 30 * (bzNoise(X / 16, t * 2, 3) - 0.5) * (1 - up); m.fillRect(X, -30, 3, h + 30); } }
  const [rc, r] = shrCv('r'); r.drawImage(mc, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = SHX[3]; r.fillRect(0, 0, 720, 420);
  const [sc, s] = shrCv('s'); s.translate(40, 30); if (dark) { s.fillStyle = '#05040c'; s.fillRect(-40, -30, 720, 420); } else { shrStars(s, t, -250, -62); s.globalCompositeOperation = 'lighter'; s.fillStyle = '#0d0820'; s.fillRect(-40, -30, 720, 420); } s.setTransform(1, 0, 0, 1, 0, 0); s.globalCompositeOperation = 'destination-in'; s.drawImage(mc, 0, 0);
  const [wc, w0] = shrCv('w'); w0.globalAlpha = 0.35; for (const [a, b] of [[-3, 0], [3, 0], [0, -3]]) w0.drawImage(rc, a, b); w0.globalAlpha = 1; for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) w0.drawImage(rc, a, b); w0.drawImage(sc, 0, 0);
  if (al < 1) { w0.globalCompositeOperation = 'destination-out'; for (let Y = 0; Y < 420; Y += 3) for (let X = Math.max(0, Math.floor(x / 3) * 3 - 340); X < 720; X += 3) if (bzNoise(X / 14, Y / 14 + t, 5) * 0.7 + hash2(X, Y, 3) * 0.3 > al * 1.1 - 0.04) w0.fillRect(X, Y, 3, 3); }          // (it goes out a piece of the sky at a time)
  q.drawImage(wc, -40, -30); q.globalAlpha = al;
  // its eye, and the light down the five pieces of its sword
  const G = shrRig(p), W = P => ({ x: x - K * P.x, y: y + K * (P.y - jy) }); if (up > 0.9) { const E = W(G.eye); shrStar(q, E.x, E.y, 15 + 3 * Math.sin(t * 9), t, 0.4); }
  if (p.ln > 0.5) G.pc.forEach((c, i) => { if (i + 0.5 > p.ln) return; const L = (i === 4 ? 21 : 16) * K, A = W(c), an = (180 - c.a) * D2R; for (let k = 0; k < L; k++) { const w = k / L > 0.75 ? (1 - k / L) * 8 : 2; if (hash2(k >> 1, Math.floor(t * 10), i) < 0.12) continue; const X = A.x + Math.cos(an) * k, Y = A.y + Math.sin(an) * k; if (Y < y - up * 400) continue; shrPx(q, X, Y - 1, SHX[3], 1, 3); if (w > 1) shrPx(q, X, Y, SHX[1], 1, 1); } }); q.globalAlpha = 1;
}
const SHR_GX = 512, SHR_GY = 312, shrGiantP = (a, T) => { const P = shrPt(a, T, true); if (a.id === 'shrLast') { P.p.jy = 0; P.p.roll = 0; return { p: P.p, x: 480, y: SHR_GY + 6 }; } P.p.jy = 0.12 * (P.p.jy || 0); return { p: P.p, x: SHR_GX + (P.x - a.actor.x) * 0.22, y: SHR_GY }; };
FX_KINDS.shrGiant = (q, e, u, dt, t) => { const T = View.dispTime(e.a, e.t0 + dt), G = shrGiantP(e.a, Math.max(e.a.t0 + 0.5, T - e.d)); shrGiant(q, G.p, G.x, G.y, t, easeOut(clamp(dt / 0.7, 0, 1)), 1 - clamp((e.t0 + dt - e.out) / 0.6, 0, 1), e.dark); };
FX_FLOOR.add('shrGiant');
// its cut: the same sweep of night, as wide as a house
FX_KINDS.shrArcG = (q, e, u, dt) => {
  const T = shrDT(e, dt), C = e.C || (e.C = []), K = SHR_GK; for (let t = e.at1 == null ? e.t0 : e.at1 + 0.005; t <= Math.min(T, e.T1); t += 0.005) { const Q = shrGiantP(e.a, t - e.d), G = shrRig(Q.p), w = P => ({ x: Q.x - K * P.x, y: Q.y + K * (P.y - (Q.p.jy || 0)) }); C.push({ t, L: [w(G.grip), ...G.pc.map(w), w(G.tip)] }); e.at1 = t; } shrSweep(q, C, T, e.tail, { px: 2, k: 2.2, cres: e.cres ? clamp((T - e.stop + 0.03) / 0.05, 0, 1) : undefined });
};
// where it came down: the ground opened in a straight line through them, light standing up out of it
FX_KINDS.shrRift = (q, e, u, dt, t) => { const o = easeOut(clamp(dt / 0.1, 0, 1)), die = clamp((dt - 0.35) / (e.life - 0.35), 0, 1); for (let i = -e.L * o; i < e.L * o; i++) { const f = Math.abs(i) / e.L, x = e.x + i, y = e.y + i * e.sl + 3 * (bzNoise(i / 9, 2, 5) - 0.5), n = bzNoise(i / 5, t * 7, 6), h = (1 - f) * (1 - die) * (30 + 74 * n) * (dt < 0.06 ? dt / 0.06 : 1), w = Math.max(1, Math.round((1 - f) * 4 * (1 - die * 0.5))); shrPx(q, x, y - 1, '#07040c', 1, w + 2); if (die < 0.9) shrPx(q, x, y, shrHex(0.4 + die * 4.5 + f * 2), 1, Math.max(1, w - 1)); for (let j = 0; j < h; j += 1) { const z = j / h; if (bzNoise(i / 3, (y - j) / 9 + t * 9, 8) < 0.15 + z * 0.5) continue; shrPx(q, x, y - j, shrHex(0.2 + z * 4.4 + die * 1.6)); } } };

// ---------------------------------------------------------------- Low Pass: his road
// three times through, one of them each time, out at one side of the stage and in again; a path laid once. shrLowAt: { x, y, z }
function shrLowPath(a) {
  if (a.shrP) return a.shrP; const u = a.actor, P = [], B = a.blows, add = (t, x, y, z) => P.push({ t, x, y, z }); add(a.t0 + 0.8, u.x, u.y, 0);
  B.forEach((b, i) => { const l = i % 2 === 0, g = b.tgt, L = b.L, xi = l ? 592 : -74, xo = l ? -74 : 592, d = l ? -1 : 1, y = g.y + 2; if (i) { add(L - 0.46, xi, lerp(B[i - 1].tgt.y, y, 0.6), 34); add(L - 0.2, lerp(xi, g.x, 0.6), y, 5); } add(L, g.x, y, 0); add(L + 0.2, lerp(g.x, xo, 0.42), y, 6); add(L + 0.46, xo, y, 34); if (i === B.length - 1) { const e = L + 0.46; add(e + 0.16, xo + d * 10, lerp(y, u.y, 0.3), 64); add(e + 0.7, lerp(xo, u.x, 0.6), lerp(y, u.y, 0.8), 78); add(e + 1.3, u.x, u.y, 0); } });
  return (a.shrP = P);
}
function shrLowAt(a, T) {
  const P = shrLowPath(a), n = P.length; if (T <= P[0].t) return P[0]; if (T >= P[n - 1].t) return P[n - 1]; let i = 0; while (P[i + 1].t < T) i++; const A = P[i], B = P[i + 1], h = B.t - A.t, k = (T - A.t) / h, m = (j, c) => { if (j <= 0 || j >= n - 1) return 0; const a0 = (P[j][c] - P[j - 1][c]) / (P[j].t - P[j - 1].t), a1 = (P[j + 1][c] - P[j][c]) / (P[j + 1].t - P[j].t); return a0 * a1 <= 0 ? 0 : 2 * a0 * a1 / (a0 + a1); };
  const H = c => { const k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * A[c] + (k3 - 2 * k2 + k) * h * m(i, c) + (3 * k2 - 2 * k3) * B[c] + (k3 - k2) * h * m(i + 1, c); }; return { x: H('x'), y: H('y'), z: H('z') };
}
// what the wing drags: a strip of the sky along the way he went, that closes
FX_KINDS.shrWake = (q, e, u, dt, t) => {
  const T = View.dispTime(e.a, e.t0 + dt), C = [], D = 0.85; for (let s = Math.max(e.t0, T - D); s <= Math.min(T, e.T1); s += 0.012) { const p = shrLowAt(e.a, s), k = 1 - (T - s) / D; C.push({ x: p.x, y: p.y - p.z - 20, h: 25 * Math.pow(Math.max(0, k), 0.8) * (k > 0.93 ? (1 - k) / 0.07 : 1), k }); } if (C.length < 3) return;
  const E = C.map((c, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = 0.75 + 0.5 * bzNoise(c.x / 13, t * 3, 4); return { ux: -(b.y - a.y) / l * c.h * w, uy: (b.x - a.x) / l * c.h * w, c }; }); q.save(); q.beginPath(); E.forEach((e, i) => q[i ? 'lineTo' : 'moveTo'](e.c.x + e.ux, e.c.y + e.uy)); for (let i = E.length - 1; i >= 0; i--) q.lineTo(E[i].c.x - E[i].ux, E[i].c.y - E[i].uy); q.closePath(); q.clip(); shrStars(q, t); q.globalCompositeOperation = 'lighter'; q.fillStyle = '#0c0820'; q.fillRect(-90, -70, 820, 500); q.restore();
  for (let i = 1; i < E.length; i++) for (const s of [1, -1]) { const a = E[i - 1], b = E[i], X = a.c.x + s * a.ux, Y = a.c.y + s * a.uy, x = b.c.x + s * b.ux, y = b.c.y + s * b.uy, n = Math.ceil(Math.hypot(x - X, y - Y)); if (n > 90) continue; for (let j = 0; j < n; j++) { const f = j / n; shrPx(q, lerp(X, x, f), lerp(Y, y, f), shrHex(1 + (1 - b.c.k) * 4.4), 1, b.c.k > 0.6 ? 2 : 1); } }
};
FX_FLOOR.add('shrWake');

// ---------------------------------------------------------------- The Last Star
// morning: painted once. Sky from violet down to cream, the sun just up, cloud lying flat below it, and all of it again in still water
// rows: only so many of them this time (painted a little every frame before it is seen, so it costs nothing when the night breaks)
function shrDawnC(rows) {
  if (shrDawnC.c) return shrDawnC.c; const W = 760, H = 420, st = shrDawnC.st || (shrDawnC.st = { y: 0, D: new ImageData(W, H) }), D = st.D, y0 = st.y, y1 = st.y = Math.min(H, rows ? y0 + rows : H), P = ['#3a2a66', '#5a3478', '#8a4684', '#c05f84', '#e8848a', '#f8ac94', '#ffcfa4', '#ffe8c4', '#fff8e6'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), by = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], hy = 226, sx = 330, sy = 214;
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) {
    const under = y > hy, Y = under ? hy - (y - hy) * 1.25 : y, r = Math.hypot(x - sx, (Y - sy) * 1.15); let v = 0.4 + 4.1 * Math.pow(clamp(Y / hy, 0, 1), 1.7) + 1.9 * Math.exp(-r / 46); const ray = Math.pow(Math.max(0, bzNoise(Math.atan2(Y - sy, x - sx) * 7 + 20, 3, 4) - 0.45), 1) * 3 * Math.exp(-r / 170); v += ray;
    const cl = bzNoise(x / 70, Y / 9, 7) * 0.65 + bzNoise(x / 24, Y / 4, 9) * 0.35, cd = clamp((cl - 0.5) * 4, 0, 1) * clamp((Y - 60) / 120, 0, 1); v += cd * (Y > 150 ? 0.7 : -0.9); if (r < 17) v = 8.4; if (under) { v -= 0.7 + (y - hy) / 90; const gl = bzNoise(x / 12, y / 1.6, 5), gw = 16 + (y - hy) * 0.5; if (Math.abs(x - sx) < gw && gl > 0.48) v = 6.6 - Math.abs(x - sx) / gw * 2; } if (y === hy) v = Math.max(v, 5.6);
    const i = clamp(Math.floor(v + by[(y & 3) * 4 + (x & 3)] / 16), 0, 8), o = (y * W + x) * 4; D.data[o] = P[i][0]; D.data[o + 1] = P[i][1]; D.data[o + 2] = P[i][2]; D.data[o + 3] = 255;
  }
  if (y1 < H) return null; const c = shrDawnC.c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(D, 0, 0); shrDawnC.st = null; return c;
}
// (the night itself, the five pieces and his road: shroud-last.js) the last cut goes from low left to high right
const SHR_CUT = { x: 320, y: 180, an: -27 * D2R };
// one comes down: a thread from the top of the sky, that widens, and is gone
FX_KINDS.shrPillar = (q, e, u, dt, t) => { const o = clamp(dt / 0.05, 0, 1), d = clamp((dt - 0.06) / (e.life - 0.06), 0, 1), w = 15 * o * Math.pow(1 - d, 2.2); for (let y = -30; y < e.y; y++) { const n = bzNoise(y / 12, t * 8, 3), h = w * (0.7 + 0.5 * n) * (y > e.y - 30 ? 1 + (y - e.y + 30) / 30 * 0.9 : 1); if (h < 0.4) continue; for (const [k, c] of [[1, 3.6], [0.66, 2], [0.36, 0.4]]) { const z = Math.round(h * k); if (z > 0 || k === 0.36) { q.fillStyle = shrHex(c + d * 2.2); q.fillRect(Math.round(e.x - z), y, z * 2 + 1, 1); } } } for (let i = 0; i < 26; i++) { const r = j => hash2(i, j, e.seed), a = -Math.PI * r(1), s = 1 - Math.exp(-dt * 5), R = 64 * (0.4 + 0.8 * r(2)) * s; if (dt > e.life * (0.5 + 0.5 * r(3))) continue; shrPx(q, e.x + Math.cos(a) * R, e.y + Math.sin(a) * R * 0.75 + 40 * dt * dt, shrHex(0.4 + u * 4.4), r(4) < 0.3 ? 2 : 1, r(4) < 0.3 ? 2 : 1); } };

// ---------------------------------------------------------------- the moves
ART.shroud.actFx2 = function (V, a, t, due, dir, X) {
  const id = a.id, { light, shake, hit, open, leap, play, live, sd, E, B, T0, y0, tl, av } = X, cen = v => ({ x: v.u.x, y: v.u.y - 24, fy: v.u.y });
  if (id === 'shrWing') {
    const s = T0 + 0.9; if (due('br', s)) { const G = shrRig(SHR_POSES.chUp), S = G.pc.map(k => ({ x: av.u.x + dir * k.x + 4 * dir * Math.cos(k.a * D2R), y: y0 + k.y, a: shrWA(dir, k.a) })); Fx.kind('shrDrops', { a, S, x: av.u.x, y: y0, T0, t0: s, life: 4 }); Fx.kind('shrMotes', { x: av.u.x + dir * 18, y: y0 - 96, w: 10, h: 80, n: 46, up: -20, sp: 110, t0: s, life: 0.9, seed: 3 }); play('shrBreak', s); light(av.u.x + dir * 18, y0 - 90, 130, s, 0.24, 0.7); shake(s, 1.6); }
    for (let i = 0; i < 5; i++) { const L = s + 0.34 + 0.05 * i; if (due('fl' + i, L)) { play('shrFall', L, { i }); Fx.dust({ x: av.u.x + [-34, 20, -62, 50, -14][i], y: y0 + 4, dir: i % 2 ? 1 : -1, n: 1, t0: L }); } } if (due('cu', T0 + 1)) { Fx.kind('shrCurtain', { t0: T0 + 1, full: T0 + 1.9, out: T0 + 5.5, life: 5.3, low: 0.72 }); play('shrNightS', T0 + 1); }
    if (due('say', T0 + 1.5) && typeof rv2Say === 'function') rv2Say(V, a.actor, 'Enough.', T0 + 1.5, 1.3, { color: '#ffe6cc' }); if (due('shk', T0 + 1.9)) play('shrRattle', T0 + 1.9); SHR_IN.forEach((d, i) => { if (due('in' + i, T0 + d)) { const P = shrRootOf(av); play('shrInto', T0 + d, { i }); light(P.x, P.y, 90, T0 + d, 0.2, 0.75); shake(T0 + d, 1.6 + i * 0.6); Fx.kind('shrMotes', { x: P.x, y: P.y, w: 6, n: 18, up: 30, sp: 150, t0: T0 + d, life: 0.5, seed: i + 2 }); } });
    const o = T0 + 4.74; if (due('gl', T0 + 4.2)) play('shrGather', T0 + 4.2); if (due('op', o)) { Fx.kind('shrBig', { a, out: T0 + 5.9, t0: o, life: 1.9 }); play('shrOpenW', o); const P = shrRootOf(av); light(P.x, P.y, 260, o, 0.5, 0.8); shake(o, 6, 0.5); Fx.kind('shrShed', { x: 330, y: 70, w: 620, h: 120, n: 44, spr: 1.6, up: 40, t0: o + 0.5, life: 3.6, seed: 5 }); for (const d of [-1, 1]) Fx.dust({ x: av.u.x, y: y0, dir: d, n: 6, t0: o }); }
  }
  if (id === 'shrNight') {
    if (due('up', T0 + 0.48)) { play('shrBeat', T0 + 0.48); for (const d of [-1, 1]) Fx.dust({ x: av.u.x, y: y0, dir: d, n: 5, t0: T0 + 0.48 }); } const w = T0 + 1.26; if (due('bt', w)) { const P = shrRootOf(av); play('shrBeat', w, { big: true }); Fx.kind('shrHang', { root: P, B: B.map(b => { const c = hit(b); return { L: b.L, x: c.x, y: c.fy }; }), t0: w, life: E.L + 1.2 - w }); play('shrHush', w + 0.4, { dur: B[0].L - w - 0.6 }); light(P.x, P.y, 150, w, 0.3, 0.5); shake(w, 1.6); }
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (due('rn' + i, L - 0.2)) play('shrRain', L - 0.2, { i }); if (c && live(i) && due('h' + i, L)) { Fx.kind('shrOpen', { x: c.x, y: c.y - 4, an: 1.32 + 0.2 * (i - 1), L: 50, gap: 8, w: 0.9, n: 26, t0: L, life: 0.44, seed: sd(i) }); Fx.kind('shrMotes', { x: c.x, y: c.fy - 4, w: 50, h: 8, n: 30, up: 70, sp: 130, t0: L, life: 0.7, seed: i + 3 }); light(c.x, c.y, 120, L, 0.26, 0.75); shake(L, 3 + i * 0.5, 0.18); play('shrCut', L, { i, big: i === B.length - 1 }); } }); if (a.done) { if (due('ld', tl + 0.9)) { play('shrStep', tl + 0.9); play('shrBeat', tl + 0.7, { soft: true }); } }
  }
  if (id === 'shrTwice') {
    const g = T0 + 0.55; if (due('gt', g)) { Fx.kind('shrGiant', { a, d: SHR_GD, out: E.L + 0.7, t0: g, life: E.L + 1.3 - g }); play('shrTower', g); light(SHR_GX, 150, 240, g, 0.8, 0.35, [150, 120, 230]); } if (due('ey', g + 0.7)) play('shrSee', g + 0.7);
    for (const i of [0, 2]) { const b = B[i], c = b && hit(b); if (!c) continue; X.arc('t' + i, b.L - 0.15, b.L + 0.12); X.shut(b.L - 0.34); X.eye(b.L - 0.4, b.L + 0.1); if (due('gl' + i, b.L - 0.5)) play('shrLeap', b.L - 0.5, { low: true }); if (due('sw' + i, b.L - 0.09)) play('shrFive', b.L - 0.09); if (live(i) && due('h' + i, b.L)) { X.gash(c, b.L, { an: i ? Math.PI + 0.5 : Math.PI - 1.05, L: 44, w: 5 }); light(c.x, c.y, 80, b.L, 0.2, 0.6); shake(b.L, 3); play('shrCut', b.L); } }
    for (const i of [1, 3]) { const b = B[i], c = b && hit(b); if (!c) continue; const L = b.L; if (due('gb' + i, L - 0.55)) play('shrLoom', L - 0.55); if (due('ga' + i, L - 0.15)) { Fx.kind('shrArcG', { a, d: SHR_GD, t0: L - 0.16, T1: L + 0.12, tail: 0.3, life: 1.1 }); play('shrHuge', L - 0.15); } if (live(i) && due('h' + i, L)) { Fx.kind('shrRift', { x: c.x, y: c.fy + 2, L: 210, sl: i === 1 ? -0.1 : 0.08, t0: L, life: 1.1 }); X.gash(c, L, { an: i === 1 ? Math.PI - 1.05 : Math.PI + 0.4, L: 150, w: 15, n: 60, big: true, life: 0.7 }); Fx.kind('pgRocks', { x: c.x, y: c.fy, n: 14, sp: 170, dir: 0, t0: L, life: 1.2, seed: i + 3 }); light(c.x, c.y, 210, L, 0.36, 0.75); shake(L, 8, 0.46); play('shrQuake', L); } } if (a.done) leap(tl + 0.82, tl + 1.16);
  }
  if (id === 'shrLow') {
    shrLowPath(a); const s = T0 + 0.8; if (due('go', s)) { play('shrBeat', s, { big: true }); Fx.kind('shrWake', { a, t0: s, T1: E.L + 0.46, life: E.L + 1.5 - s }); for (const d of [0.4, 1]) Fx.dust({ x: av.u.x, y: y0, dir: d, n: 7, t0: s }); shake(s, 2); } if (due('hm', T0 + 0.2)) play('shrGather', T0 + 0.2);
    B.forEach((b, i) => { const L = b.L, c = hit(b), d = i % 2 ? -dir : dir; X.arc('p' + i, L - 0.07, L + 0.12, { tail: 0.16 }); X.eye(L - 0.4, L + 0.4); if (due('fl' + i, L - 0.4)) play('shrFly', L - 0.4); for (const k of [-0.2, -0.08, 0.06, 0.18]) if (due('du' + i + k, L + k)) { const P = shrLowAt(a, L + k); if (P.x > 0 && P.x < 640) Fx.dust({ x: P.x, y: P.y, dir: -d, n: 3, t0: L + k }); } if (due('sw' + i, L - 0.06)) play('shrFive', L - 0.06); if (c && live(i) && due('h' + i, L)) { X.gash(c, L, { an: d < 0 ? Math.PI + 0.1 : -0.1, L: 70, w: 7, n: 30, big: true }); light(c.x, c.y, 120, L, 0.26, 0.75); shake(L, 4, 0.22); play('shrCut', L, { i, big: i === B.length - 1 }); } }); if (a.done && due('ld', tl + 1.76)) play('shrStep', tl + 1.76);
  }
  if (id === 'shrLast') shrLastFx(V, a, t, due, dir, X);
};
{
  const A = ART.shroud, win = shrWin;
  A.cineCam2 = function (V, a, t, c) {
    const s = t - a.t0, v = V.of(a.actor), f = (k, x, y, z) => (k <= 0 ? c : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) });
    if (a.id === 'shrWing') { const k = win(s, 0.1, 4.62, 0.8, 0.14), z = win(s, 4.62, 6.6, 0.14, 0.7), b = f(z, 320, 180, 1); return { x: lerp(b.x, v.u.x - 10, k), y: lerp(b.y, v.u.y - 44, k), z: lerp(b.z, 1.7 + 0.28 * smooth(clamp((s - 2.6) / 1.9, 0, 1)), k) }; } if (!a.blows.length) return null; const L = a.blows[a.blows.length - 1].L - a.t0;
    if (a.id === 'shrNight' || a.id === 'shrTwice' || a.id === 'shrLow') return f(win(s, 0.2, L + 1, 0.6, 0.6), 320, 180, 1);
    if (a.id === 'shrLast') return shrLastCam(V, a, s, c, f, win); return null;
  };
  A.cineDark2 = function (V, a, t) { const s = t - a.t0, L = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 0; return a.id === 'shrNight' ? 0.74 * win(s, 0.5, L, 0.6, 0.4) : a.id === 'shrTwice' ? 0.55 * win(s, 0.3, L + 0.3, 0.5, 0.5) : a.id === 'shrLow' ? 0.35 * win(s, 0.3, L + 0.4, 0.4, 0.5) : 0; };
  A.rate2 = (a, s) => { if (a.id === 'shrWing') return lerp(1, 0.4, win(s, 4.86, 5.0, 0.04, 0.14)); if (a.id === 'shrTwice') { let k = 1; for (const i of [1, 3]) if (a.blows[i]) { const l = a.blows[i].L - a.t0; k = Math.min(k, lerp(1, 0.3, win(s, l + 0.01, l + 0.07, 0.02, 0.1))); } return k; } if (a.id === 'shrLast') return shrLastRate(a, s, win); return 1; };
  const road = (v, t) => { const a = View.F && View.F.act; if (a && a.id === 'shrLast' && a.actor === v.u) { const Q = shrLastAt(a, View.dispTime(a, t)); return Q && { x: Math.round(Q.x), y: Math.round(Q.y), up: Math.round(Q.z), flip: Q.flip }; } if (!a || a.id !== 'shrLow' || a.actor !== v.u || !a.blows.length) return null; const T = View.dispTime(a, t); if (T < a.t0 + 0.8) return null; const p = shrLowAt(a, T); return { x: p.x, y: p.y, up: p.z }; };
  const hook = () => { if (View.posHook && View.posHook.shr2) return; const h0 = View.posHook, h = function (v, t) { return (h0 ? h0.call(this, v, t) : null) || road(v, t); }; if (h0) for (const k in h0) h[k] = h0[k]; h.shr2 = true; View.posHook = h; };
  const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
}

// ---------------------------------------------------------------- how he comes, and how he falls
// The lamps go, one after another. Night comes across the ground from the edge of the field with him on it, not moving a foot: slowly; then most
// of the way at once; then slowly again. He stops. The five pieces shut. He looks at you.
Object.assign(SHR_POSES, (() => { const A = o => Object.assign({}, SHR_BASE, o), g = { jy: 13, ff: 2, fb: -3, ffy: 0, fby: 3, lHx: 10, lHy: -31, fa: 52, eye: 0 }, P = { arW: A(Object.assign({}, g, { lean: 0, tip: 16, pa: 156, cl: -3, sp: 0.5 })), arR: A({ jy: 2, drop: 12, lean: 18, tip: 0, ff: 15, fb: -20, fby: 8, cl: 17, pa: 173, eye: 0, sp: 0.3 }), arG: A(Object.assign({}, g, { lean: 0, tip: 16, pa: 154, cl: -4, sp: 0.8 })), arS: A({ tip: 16, eye: 0, sp: 0.8, pa: 160, cl: 4 }) }; for (let i = 1; i <= 5; i++) P['ar' + i] = A({ tip: i === 5 ? 4 : 16, eye: i === 5 ? 2 : 0, pa: 162, sp: [0, 0.62, 0.44, 0.27, 0.12, 0][i], cl: i === 5 ? 5 : 1 }); return P; })());
const shrComeX = s => (s < 1.3 ? lerp(170, 88, clamp(s / 1.3, 0, 1)) : s < 1.6 ? lerp(88, 24, smooth((s - 1.3) / 0.3)) : 24 * Math.pow(1 - clamp((s - 1.6) / 0.85, 0, 1), 1.6));          // how far from his place he is, s into it
FX_KINDS.shrDim = (q, e, u, dt) => { const T = e.t0 + dt, n = clamp(dt / e.step, 0, 5), k = (Math.floor(n) + smooth(clamp((n % 1) * 4, 0, 1))) / 5 * 0.62 * (1 - smooth(clamp((T - e.out) / 0.9, 0, 1))); q.globalAlpha = k; q.fillStyle = SHR_V[0]; q.fillRect(-90, -70, 820, 500); q.globalAlpha = 1; if (k > 0.3) Stage.shrOff = true; }; FX_FLOOR.add('shrDim');
ARRIVE.shroud = {
  len: 4.4, keys: [[0, 'arW', 0], [1.2, 'arW', 0], [1.42, 'arR', 0.2], [1.54, 'arR', 0], [1.82, 'arG', 0.28], [2.3, 'arG', 0], [2.62, 'arS', 0.3], ...[0, 1, 2, 3, 4].map(i => [2.92 + i * 0.14 + (i === 4 ? 0.1 : 0), 'ar' + (i + 1), 0.05, 'in']), [3.9, 'ar5', 0], [4.4, 'idle', 0.5]], at(v, s) { return { dx: shrComeX(s) }; },
  cues: [[0.05, (V, v, t) => { Fx.kind('shrDim', { t0: t, step: 0.3, out: t + 3.5, life: 4.5 }); Fx.kind('shrPool', { v: v.u, at: T => ({ x: v.u.x + shrComeX(T - t + 0.05), y: v.u.y }), R: 32, t0: t, T1: t + 2.35, off: 0.6, life: 3 }); Sfx.play('shrRush', 1.22); Sfx.play('shrHush', 0, { dur: 2.6 }); }], ...[0, 1, 2, 3, 4].map(i => [2.92 + i * 0.14 + (i === 4 ? 0.1 : 0), () => Sfx.play('shrClack', 0, { i })]), [3.6, (V, v, t) => { if (!v.p || v.p.lHx == null) return; const z = shrLive(v), E = z.w(z.G.eye); Sfx.play('shrSee'); Fx.kind('shrGlint', { x: E.x, y: E.y, r: 15, t0: t, life: 0.34 }); }]],
};
// He gets a hand to the sword and goes down behind it. The pieces go out one at a time and fall. The wing lets go of its stars. He looks up, once.
FX_KINDS.shrLie = (q, e, u, dt, t) => { for (let i = 0; i < 5; i++) { const s = dt - i * 0.16; if (s < 0) { shrLoose(q, e.S[i].x, e.S[i].y, e.S[i].a, i === 4); continue; } const X = e.x + e.dir * (6 + i * 13), Y = e.y + [3, -2, 5, 0, 3][i], k = clamp(s / 0.24, 0, 1), b = clamp((s - 0.24) / 0.18, 0, 1); shrLoose(q, lerp(e.S[i].x, X, k), lerp(e.S[i].y, Y - 2, k * k) - 5 * Math.sin(b * Math.PI), lerp(e.S[i].a, [176, 8, 170, -4, 184][i], k), i === 4); if (s > 0.1 && s < 0.5) shrStar(q, X, Y - 4, 8 * (1 - (s - 0.1) / 0.4), t, 1.5); } };
FALL.shroud = {
  len: 4.6, lie: 0.7, keys: [[0, 'flJ', 0.12, 'out'], [0.36, 'flJ', 0], [0.8, 'flS', 0.4], [1.2, 'flK', 0.36, 'in'], [1.5, 'flK', 0], [1.52, 'flO', 0.02], [2.6, 'flO', 0], [3, 'flU', 0.36], [3.6, 'flU', 0], [4.4, 'flE', 0.7]],
  cues: [[0.02, () => Sfx.play('shrCut', 0, { big: true })], [1.16, (V, v, t) => { Sfx.play('shrStep'); Sfx.play('shrFall', 0, { i: 0 }); for (const d of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 3, t0: t }); }],
    [1.52, (V, v, t) => { const d = V.dirOf(v.u), G = shrRig(SHR_POSES.flK), S = G.pc.map(k => ({ x: v.u.x + d * (k.x + 8 * Math.cos(k.a * D2R)), y: Math.min(v.u.y + 2, v.u.y + k.y + 8 * Math.sin(k.a * D2R)), a: shrWA(d, k.a) })); Fx.kind('shrLie', { S, x: v.u.x + d * 18, y: v.u.y, dir: d, t0: t, life: 4.2 }); for (let i = 0; i < 5; i++) Sfx.play('shrFall', 0.2 + i * 0.16, { i }); }],
    [1.7, (V, v, t) => { v.shrFl = t; if (v.u.shrWing) { const P = shrRootOf(v); Fx.kind('shrLose', { P, d: V.dirOf(v.u), t0: t, life: SHR_LOSE + 1.9 }); } Sfx.play('shrGone'); Sfx.play('shrHush', 0, { dur: 2 }); }], [4, () => Sfx.play('shrBreath')]],
};

// ---------------------------------------------------------------- sounds
Object.assign(SOUNDS, {
  shrBreak(S, t) { S.burst(t, { dur: 0.02, f: 5200, q: 1.2, gain: 0.16 }); for (const [f, d] of [[2637, 0], [3136, 0.03], [3951, 0.06], [2349, 0.1], [4699, 0.13]]) S.tone(t + d, 1.1, { type: 'sine', f0: f, f1: f * 0.97, gain: 0.026, attack: 0.002 }); },
  shrFall(S, t, o = {}) { const k = 1 + 0.09 * (o.i || 0); S.burst(t, { dur: 0.016, f: 2700 * k, q: 1.6, gain: 0.12 }); S.tone(t, 0.4, { type: 'triangle', f0: 1180 * k, f1: 1150 * k, gain: 0.045, attack: 0.001 }); S.burst(t + 0.13, { dur: 0.012, f: 3100 * k, q: 2, gain: 0.06 }); S.burst(t + 0.2, { dur: 0.01, f: 3300 * k, q: 2, gain: 0.03 }); },
  shrRattle(S, t) { for (let i = 0; i < 26; i++) { const d = i * 0.03 + Math.random() * 0.02; S.burst(t + d, { dur: 0.01, f: 2400 + Math.random() * 2200, q: 2.4, gain: 0.03 + 0.05 * i / 26 }); } S.tone(t, 0.9, { type: 'sine', f0: 55, f1: 82, gain: 0.14, attack: 0.6 }); },
  shrInto(S, t, o = {}) { const k = 1 + 0.12 * (o.i || 0); S.thump(t, { f0: 190 * k, f1: 44, dur: 0.2, gain: 0.42 }); S.burst(t, { dur: 0.03, f: 1500 * k, q: 1, gain: 0.2 }); S.tone(t, 0.6, { type: 'triangle', f0: 740 * k, f1: 735 * k, gain: 0.05, attack: 0.002 }); S.tone(t, 0.6, { type: 'triangle', f0: 1110 * k, f1: 1100 * k, gain: 0.03, attack: 0.002 }); },
  shrGather(S, t) { S.noise(t, 0.56, { filter: 'bandpass', f0: 300, f1: 1500, q: 1.2, gain: 0.14, attack: 0.5 }); S.tone(t, 0.56, { type: 'sine', f0: 65, f1: 110, gain: 0.16, attack: 0.5 }); },
  shrOpenW(S, t) { S.thump(t, { f0: 130, f1: 26, dur: 0.9, gain: 0.6 }); S.noise(t, 1, { filter: 'lowpass', f0: 2400, f1: 160, gain: 0.42, attack: 0.03 }); for (let i = 0; i < 12; i++) S.swish(t + i * 0.022, { dur: 0.3, f0: 300 + 60 * i, fp: 1500 + 150 * i, f1: 500, q: 1.2, gain: 0.09, peak: 0.4 }); for (const [f, d] of [[293.7, 0], [440, 0.05], [587.3, 0.1], [880, 0.18], [1318.5, 0.28]]) S.tone(t + d, 2.4, { type: 'triangle', f0: f, f1: f, gain: 0.045, attack: 0.05 }); },
  shrBeat(S, t, o = {}) { const g = o.big ? 1.3 : o.soft ? 0.5 : 1; S.noise(t, 0.46, { filter: 'lowpass', f0: 900, f1: 140, gain: 0.36 * g, attack: 0.06 }); S.thump(t + 0.03, { f0: 90, f1: 34, dur: 0.3, gain: 0.34 * g }); for (let i = 0; i < 5; i++) S.swish(t + i * 0.02, { dur: 0.24, f0: 400, fp: 1500 + 200 * i, f1: 600, q: 1.3, gain: 0.06 * g, peak: 0.4 }); },
  shrHush(S, t, o = {}) { const d = o.dur || 1; S.noise(t, d, { filter: 'bandpass', f0: 600, f1: 420, q: 2, gain: 0.05, attack: d * 0.5 }); S.tone(t, d, { type: 'sine', f0: 73, f1: 69, gain: 0.08, attack: d * 0.4 }); for (const f of [1174, 1760]) S.tone(t, d, { type: 'sine', f0: f, f1: f * 1.01, gain: 0.01, attack: d * 0.5 }); },
  shrRain(S, t, o = {}) { for (let i = 0; i < 9; i++) { const d = i * 0.02 + Math.random() * 0.02; S.swish(t + d, { dur: 0.15, f0: 2600, fp: 1900, f1: 700, q: 1.6, gain: 0.07, peak: 0.6 }); S.burst(t + d + 0.18, { dur: 0.012, f: 1400 + 1800 * Math.random(), q: 1.6, gain: 0.07 }); } },
  shrTower(S, t) { S.tone(t, 1.6, { type: 'sawtooth', f0: 36, f1: 55, gain: 0.1, attack: 0.8 }); S.tone(t, 1.6, { type: 'sine', f0: 55, f1: 55, gain: 0.18, attack: 0.6 }); S.noise(t, 1.2, { filter: 'lowpass', f0: 200, f1: 700, gain: 0.16, attack: 0.8 }); for (const f of [587, 698, 880]) S.tone(t + 0.3, 1.6, { type: 'sine', f0: f, f1: f, gain: 0.018, attack: 0.6 }); },
  shrLoom(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 48, f1: 70, gain: 0.2, attack: 0.36 }); S.noise(t, 0.42, { filter: 'lowpass', f0: 160, f1: 620, gain: 0.16, attack: 0.36 }); },
  shrHuge(S, t) { S.swish(t, { dur: 0.36, f0: 110, fp: 620, f1: 120, q: 0.6, gain: 0.5, peak: 0.45 }); for (let i = 0; i < 5; i++) S.swish(t + i * 0.02, { dur: 0.3, f0: 260 + 70 * i, fp: 1100 + 180 * i, f1: 300, q: 1.2, gain: 0.1, peak: 0.45 }); },
  shrQuake(S, t) { S.thump(t, { f0: 140, f1: 22, dur: 0.9, gain: 0.66 }); S.burst(t, { dur: 0.06, f: 1500, q: 0.6, gain: 0.34 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 2600, f1: 120, gain: 0.36, attack: 0.004 }); S.debris(t + 0.04, 18, 0.7, 400, 1900, 0.045); for (const f of [880, 1318]) S.tone(t, 1, { type: 'triangle', f0: f, f1: f * 0.98, gain: 0.03, attack: 0.002 }); },
  shrFly(S, t) { S.swish(t, { dur: 0.8, f0: 200, fp: 1500, f1: 240, q: 0.7, gain: 0.36, peak: 0.5 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 300, f1: 800, gain: 0.16, attack: 0.36 }); },
  shrOut(S, t) { [2637, 2349, 1975, 1760, 1480, 1174, 880, 587].forEach((f, i) => S.tone(t + i * 0.1, 0.16, { type: 'sine', f0: f, f1: f * 0.94, gain: 0.03, attack: 0.004 })); },
  shrPillarS(S, t, o = {}) { const k = 1 + 0.12 * (o.i || 0); S.thump(t, { f0: 170, f1: 30, dur: 0.5, gain: 0.5 }); S.burst(t, { dur: 0.03, f: 3400, q: 1, gain: 0.24 }); S.noise(t, 0.6, { filter: 'highpass', f0: 5000, f1: 1400, gain: 0.12, attack: 0.003 }); for (const f of [880, 1318, 1760]) S.tone(t, 1.2, { type: 'triangle', f0: f * k, f1: f * k, gain: 0.034, attack: 0.002 }); },
  shrSky(S, t, o = {}) { S.burst(t, { dur: 0.014, f: 6400, q: 1.4, gain: 0.2 }); S.tone(t, 0.4, { type: 'sine', f0: 5274, f1: 5200, gain: 0.04, attack: 0.001 }); const b = t + (o.gap == null ? 0.34 : o.gap); S.thump(b, { f0: 150, f1: 18, dur: 1.4, gain: 0.7 }); S.noise(b, 1.8, { filter: 'lowpass', f0: 5200, f1: 120, gain: 0.46, attack: 0.004 }); S.burst(b, { dur: 0.08, f: 2400, q: 0.6, gain: 0.4 }); S.tone(b, 1.8, { type: 'sawtooth', f0: 58, f1: 29, gain: 0.12, attack: 0.01 }); },
  shrDawn(S, t) { for (const [f, d] of [[293.7, 0], [370, 0.1], [440, 0.2], [587.3, 0.35], [740, 0.5], [1174.7, 0.8]]) S.tone(t + d, 3, { type: 'triangle', f0: f, f1: f, gain: 0.04, attack: 0.5 }); S.noise(t, 2.4, { filter: 'bandpass', f0: 800, f1: 1600, q: 0.7, gain: 0.07, attack: 1 }); },
});
Object.assign(SOUNDS, { shrFan(S, t) { for (let i = 0; i < 5; i++) { S.burst(t + i * 0.07, { dur: 0.012, f: 2300 - 130 * i, q: 2, gain: 0.06 }); S.tone(t + i * 0.07, 0.3, { type: 'triangle', f0: 620 - 40 * i, f1: 560 - 40 * i, gain: 0.022, attack: 0.003 }); } S.swish(t, { dur: 0.42, f0: 900, fp: 1500, f1: 500, q: 1.4, gain: 0.06, peak: 0.4 }); } });

// ---------------------------------------------------------------- his icon: the sword, standing open
(function shrIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !shrIcons.n) { shrIcons.n = 1; document.addEventListener('DOMContentLoaded', shrIcons); } return; }
  STATUS_ART.shrOpen = { pal: { a: '#fff4e0', b: '#ffb9b0', c: '#8c94ac', d: '#4a4e66' }, rows: ['......ac', '.....acd', '....b.d.', '..acb...', '..cd....', '.b......', 'ac......', 'cd......'] };
})();
