'use strict';
// THE SHROUDED MAN'S EFFECTS AND SOUNDS, ON FOOT (moves: shroud-moves.js; body: shroud.js; the change and after: shroud2-fx.js).
//
// One light, starlight at dawn: cream in the middle, rose round it, going out through wine. What is his alone: the five pieces shut into one
// blade for a cut, and the cut opens what it goes through: behind the edge there is night, with stars in it. And the pieces go where he tells them.

const SHX = ['#ffffff', '#fff3de', '#ffd6bc', '#f58aa0', '#a43e66', '#551d44', '#241334'], SHR_LT = [255, 190, 170], SHR_NT = '#05040c';
const shrHex = i => SHX[clamp(Math.round(i), 0, 6)];
// where he is at T and everything on him then; and (live) as he is drawn now. w(): a point of his to the stage
function shrPt(a, T, raw) {
  const v = View.of(a.actor), D = raw || !View.dispTime ? T : View.dispTime(a, T), p = Object.assign({}, poseAt(actionKeys(a), SHR_POSES, 'idle', D)); p.wn = a.actor.shrWing ? 1 : 0; if (p.wn) p.jy = (p.jy || 0) + shrHover(p, T); p.bd += shrLag(a, T, p);
  const G = shrRig(p), d = View.dirOf(a.actor), s = p.fl > 0.5 ? d : -d, S = View.strikeAt(a), x = lerp(v.u.x, S.x, p.adv || 0) + View.pastOf(a, p), y = lerp(v.u.y, S.y, p.adv || 0); if (a.id === 'shrWhich' && a.shrW) { const Q = shrWhichAt(a, a.shrW.real, D), z = Q.flip ? -1 : 1; return { p, G, s: z, x: Q.x, y: Q.y, w: P => ({ x: Q.x + z * P.x, y: Q.y + P.y - (p.jy || 0) }) }; } if (a.id === 'shrLast') { const Q = shrLastAt(a, D); if (Q) { const z = Q.flip ? -1 : 1, c = Math.cos(Q.roll * D2R), n = Math.sin(Q.roll * D2R), h = SHR_PIV; return { p, G, s: z, x: Q.x, y: Q.y, w: P => { const X = P.x, Y = P.y + h; return { x: Q.x + z * (c * X - n * Y), y: Q.y - Q.z - (p.jy || 0) - h + n * X + c * Y }; } }; } } if (a.id === 'shrLow' && T > a.t0 + 0.8) { const Q = shrLowAt(a, D); return { p, G, s, x: Q.x, y: Q.y, w: P => ({ x: Q.x + s * P.x, y: Q.y - Q.z + P.y - (p.jy || 0) }) }; } return { p, G, s, x, y, w: P => ({ x: x + s * P.x, y: y + P.y - (p.jy || 0) }) };
}
function shrLive(v) { const G = shrRig(v.p), s = v.flip ? -1 : 1; return { G, s, w: P => ({ x: v.x + s * P.x, y: v.y + (v.lift || 0) + P.y }) }; }
const shrDT = (e, dt) => View.dispTime(e.a, e.t0 + dt);          // the clock he is drawn on: what is out of his hand waits with him at a blow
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

// ---------------------------------------------------------------- the swing: one sweep of night behind the edge
// C: samples of the blade, each { t, L: points from the hand to its tip }. Filled between one and the next, the blade's outer two thirds near the
// edge and thinning to a line at the tip the older it is. Read on the clock he is drawn on, so it hangs there while the blow is held
const SHR_NIN = ['#080718', '#100d2c', '#1c1748', '#302464'];
function shrSweep(q, C, T, tail, o = {}) {
  const K = C.filter(c => T - c.t < tail), z = o.px || 1, sc = o.k || 1; if (K.length < 2) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const c of K) for (const p of c.L) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  x0 = Math.max(-60, Math.floor(x0) - 4); y0 = Math.max(-60, Math.floor(y0) - 4); x1 = Math.min(700, x1 + 4); y1 = Math.min(o.ground || 352, y1 + 4); const w = Math.ceil((x1 - x0) / z) + 1, h = Math.ceil((y1 - y0) / z) + 1; if (w < 3 || h < 3) return; const A = new Int8Array(w * h).fill(-1), n = K[0].L.length - 1;
  const at = (c, u) => { const f = u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = c.L[i], b = c.L[i + 1]; return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }; };
  // (o.cres: a crescent. Thin where it began; once the blade has stopped, o.cres 1, thin where it ended too)
  const D = [0]; if (o.cres != null) { for (let i = 1; i < K.length; i++) { const a = K[i - 1].L[n], b = K[i].L[n]; D.push(D[i - 1] + Math.hypot(b.x - a.x, b.y - a.y)); } } const all = D[D.length - 1] || 1, wide = f => lerp(Math.pow(clamp(f, 0, 1), 0.7), Math.pow(Math.max(0, Math.sin(Math.PI * clamp(f, 0, 1))), 0.8), o.cres);
  for (let i = 1; i < K.length; i++) {
    const a = K[i - 1], b = K[i], far = Math.max(...a.L.map((p, k) => Math.hypot(b.L[k].x - p.x, b.L[k].y - p.y))); if (far < (o.slow || 1.2) * sc) continue; const m = Math.ceil(far / (0.7 * z)), sg = c => Math.max(...c.L.slice(1).map((p, k) => Math.hypot(p.x - c.L[k].x, p.y - c.L[k].y))), len = n * Math.max(sg(a), sg(b)), du = 0.7 * z / Math.max(8, len), now = T - b.t < 0.0075;
    for (let j = 0; j < m; j++) {
      const f = j / m, v = 1 - (T - lerp(a.t, b.t, f)) / tail; if (v <= 0) continue; const wd = o.cres == null ? 1 : wide(lerp(D[i - 1], D[i], f) / all), in0 = lerp(1, 0.26, Math.pow(v, 1.25) * wd); if (in0 > 0.985) continue;
      for (let u = in0; u <= 1; u += du) {
        const P = at(a, u), Q = at(b, u), X = Math.round((P.x + (Q.x - P.x) * f - x0) / z), Y = Math.round((P.y + (Q.y - P.y) * f - y0) / z); if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        const d = (1 - u) * len / sc, rim = 2.6 * v + 0.6, g = (u - in0) / Math.max(0.01, 1 - in0), ns = hash2(X >> 1, Y, 4); let c;          // (d: how far in from the tip's path)
        if (d < rim) c = Math.round((1 - v) * 3.2 + d / rim * 1.2); else if (d < rim + 3.4 * v) c = Math.round(2.2 + (1 - v) * 2.4 + (d - rim) / 3.4 + ns * 0.6);
        else if (now && g > 0.1 && g < 0.75 && ns > 0.25 + g && (z < 2 || f > 0.7)) c = 9;          // (2026-12-23: streaks of light off the edge. It was solid all the way in: a blunt cream block on whoever was hit)
         else { if (ns > v * 1.9 + g * 0.5) continue; const st = hash2(Math.round(X + x0 / z), Math.round(Y + y0 / z), 12); c = st < 0.022 ? 0 : st < 0.05 ? 3 : g < 0.16 ? 4 : 10 + clamp(Math.floor(g * 2.6 + ns * 1.2), 0, 3); }
        A[Y * w + X] = clamp(c, 0, 13);
      }
    }
  }
  // (the bright edge is only round the outside: where the blade slid along itself, the older edges inside it go dark)
  const F = A.slice(), full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && F[y * w + x] >= 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, c = F[i]; if (c < 0 || c > 8 || (c === 0 && hash2(x + x0 / z | 0, y + y0 / z | 0, 12) < 0.022)) continue; const d = c < 2 ? 3 : 5; if (full(x, y - d) && full(x, y + d) && full(x - d, y) && full(x + d, y) && full(x - d, y + d) && full(x + d, y + d)) A[i] = 10 + clamp(Math.floor(hash2(x >> 1, y, 4) * 3), 0, 3); }
  for (let y = 0; y < h; y++) { let run = 0, c0 = -1; for (let x = 0; x <= w; x++) { const c = x < w ? A[y * w + x] : -1; if (c !== c0) { if (c0 >= 0) { q.fillStyle = c0 === 9 ? SHX[1] : c0 >= 10 ? SHR_NIN[c0 - 10] : SHX[Math.min(6, c0)]; q.fillRect(x0 + run * z, y0 + y * z, (x - run) * z, z); } run = x; c0 = c; } } }
}
FX_KINDS.shrArc = (q, e, u, dt) => {
  const T = shrDT(e, dt), C = e.C || (e.C = []), add = t => { const P = shrPt(e.a, t, true), G = P.G; C.push({ t, L: [P.w(G.grip), ...G.pc.map(c => P.w(c)), P.w(G.tip)] }); };
  for (let t = e.at1 == null ? e.t0 : e.at1 + 0.005; t <= Math.min(T, e.T1); t += 0.005) { add(t); e.at1 = t; } shrSweep(q, C, T, e.tail, { ground: e.ground });
};
// ---------------------------------------------------------------- the cut: a slit opened in what is there, night and stars inside it. an (rad) the way
// the blade went; L half its length; w how wide it opens. big: the world goes out for an instant first, and there is only the line
FX_KINDS.shrGash = (q, e, u, dt) => {
  const c = Math.cos(e.an), s = Math.sin(e.an), L = e.L * easeOut(clamp(dt / 0.045, 0, 1)), op = smooth(clamp((dt - 0.05) / 0.1, 0, 1)) * (1 - smooth(clamp((u - 0.4) / 0.6, 0, 1))), W = (e.w || 5) * op;
  for (let i = -L; i <= L; i += 0.7) {
    const f = i / L, k = Math.pow(Math.max(0, 1 - f * f), 0.8), h = W * k * (0.75 + 0.5 * bzNoise(i / 7, e.seed, 4)), x = e.x + c * i, y = e.y + s * i; if (u > 0.55 && Math.abs(f) > 1 - (u - 0.55) * 1.7) continue;
    if (h < 0.8) { const n = dt < 0.09 ? Math.round(2 * k * (e.big ? 1.6 : 1)) : 0; for (let j = -n; j <= n; j++) shrPx(q, x - s * j, y + c * j, shrHex(n ? Math.abs(j) / n * 2 : u * 4)); continue; }
    for (let j = -h; j <= h; j += 0.7) { const X = Math.round(x - s * j), Y = Math.round(y + c * j), st = hash2(X, Y, 7); q.fillStyle = st < 0.05 ? SHX[0] : st < 0.1 ? SHX[3] : SHR_NIN[clamp(Math.floor(Math.abs(j) / h * 2 + hash2(X >> 2, Y >> 1, 3) * 2), 0, 3)]; q.fillRect(X, Y, 1, 1); }
    for (const d of [-1, 1]) { shrPx(q, x - s * (h + 0.6) * d, y + c * (h + 0.6) * d, shrHex(u * 3)); shrPx(q, x - s * (h + 1.6) * d, y + c * (h + 1.6) * d, shrHex(2.6 + u * 2.6)); }
  }
  // what it knocks out of them: chips of light, thrown the way the blade was going, falling
  const n = e.n || 18; for (let i = 0; i < n; i++) { const z = j => hash2(i, j, e.seed), l = e.life * (0.45 + 0.55 * z(1)); if (dt > l) continue; const k = dt / l, sp = (70 + 210 * z(2)) * (e.big ? 1.3 : 1), a = e.an + (z(3) - 0.5) * 1.3, g = (1 - Math.exp(-dt * 5)) / 5, X = e.x + Math.cos(a) * sp * g, Y = e.y + (z(4) - 0.5) * 14 + Math.sin(a) * sp * g + 130 * dt * dt, m = Math.max(1, Math.round((1 - k) * 5 * z(5))); for (let j = 0; j < m; j++) shrPx(q, X - Math.cos(a) * j, Y - Math.sin(a) * j, shrHex(k * 3.6 + j * 0.5), j < 1 && z(5) > 0.6 ? 2 : 1); }
};
FX_KINDS.shrBlink = (q, e, u, dt) => {          // the world out, everyone still in it lit, and one line from edge to edge
  const k = dt < 0.07 ? 1 : dt < 0.11 ? 0.72 : dt < 0.15 ? 0.4 : 0.16; q.globalAlpha = k; q.fillStyle = SHR_NT; q.fillRect(-200, -200, 1040, 800); q.globalAlpha = 1; if (dt > 0.12) return; const c = Math.cos(e.an), s = Math.sin(e.an), h = dt < 0.05 ? 2 : 1; for (let i = -700; i < 700; i++) { const w = Math.round(h * (1 - Math.abs(i) / 760)); for (let j = -w; j <= w; j++) shrPx(q, e.x + c * i - s * j, e.y + s * i + c * j, shrHex(Math.abs(j) + Math.abs(i) / 300 + dt * 20)); }
};
FX_FLOOR.add('shrBlink');
// the five pieces, each its own thin cut, side by side (Close the Hand). an (rad) which way; L how long; w how wide
FX_KINDS.shrOpen = (q, e, u, dt) => {
  const c = Math.cos(e.an), s = Math.sin(e.an), g = easeOut(clamp(dt / 0.05, 0, 1));
  for (let i = 0; i < 5; i++) { const o = (i - 2) * (e.gap || 6), d = dt - Math.abs(i - 2) * 0.018; if (d < 0) continue; const k = clamp((d - 0.05) / 0.12, 0, 1), die = clamp((u - 0.45) / 0.55, 0, 1), L = e.L * (1 - 0.13 * Math.abs(i - 2)) * g * (1 + 0.15 * k), dr = (i - 2) * 5 * easeOut(clamp((u - 0.1) / 0.9, 0, 1)), z = i % 2 ? 7 : -5; shrLine(q, e.x - s * (o + dr) + c * z, e.y + c * (o + dr) + s * z, e.an, L, (i === 2 ? 2.6 : 1.7) * (e.w || 1) * (0.35 + 0.9 * k) * (1 - die), die * 2, e.seed + i, die * 0.8); }
  for (let i = 0; i < (e.n || 16); i++) { const z = j => hash2(i, j, e.seed), l = e.life * (0.5 + 0.5 * z(1)); if (dt > l) continue; const r = (z(2) - 0.5) * 2 * e.L * 0.7, v = (z(3) - 0.5) * 110, k = dt / l, ss = 1 - Math.exp(-dt * 5); shrPx(q, e.x + c * r - s * v * ss * 0.5 + c * v * 0.6 * ss, e.y + s * r + c * v * ss * 0.5 + 34 * k * k, shrHex(k * 5), k < 0.4 && i % 3 === 0 ? 2 : 1); }
};
// the cut that has not happened yet
FX_KINDS.shrWait = (q, e, u, dt, t) => { const c = Math.cos(e.an), s = Math.sin(e.an); for (let i = 2; i < 3; i++) { const o = (i - 2) * 8, L = e.L * (1 - 0.13 * Math.abs(i - 2)) * easeOut(clamp(dt / 0.1, 0, 1)); for (let k = -L; k < L; k++) if (hash2(Math.floor(k), i, 3) < 0.3 + 0.35 * u) shrPx(q, e.x + c * k - s * o, e.y + s * k + c * o, hash2(Math.floor(k), Math.floor(t * 12), i) < 0.2 + u * 0.3 ? SHX[3] : SHX[4]); } };
// the pool of night he comes over: the sky, under him and a little way behind, with a lit edge; and two or three of him still where he was a
// moment ago. at(T): { x, y, flip } the ground under him; e.k(T) how much of it there is; e.a his action, if it waits with him at a blow
FX_KINDS.shrPool = (q, e, u, dt, t) => {
  const T = e.a ? shrDT(e, dt) : e.t0 + dt, k = T => smooth(clamp((T - e.t0) / 0.16, 0, 1)) * (1 - smooth(clamp((T - e.T1) / (e.off || 0.4), 0, 1))), C = []; for (let i = 0; i < 46; i++) { const s = T - i * 0.0135, g = k(s) * (1 - i / 46); if (s < e.t0 || g < 0.04) continue; const P = e.at(s), l = C[C.length - 1]; if (l && Math.hypot(l.x - P.x, (l.y - P.y) * 3) < l.r * 0.38) continue; C.push({ x: P.x, y: P.y + 1, r: (e.R || 27) * Math.pow(g, 0.7), g }); } if (!C.length) return;
  const rim = (c, j, n) => { const a = j / n * TAU, z = 0.8 + 0.4 * bzNoise(Math.cos(a) * 1.6 + c.x / 16, Math.sin(a) * 1.6 + c.y / 9 + t * 0.8, 6); return { x: c.x + Math.cos(a) * c.r * z, y: c.y + Math.sin(a) * c.r * 0.3 * z }; };
  q.save(); q.beginPath(); for (const c of C) for (let j = 0; j <= 26; j++) { const p = rim(c, j, 26); q[j ? 'lineTo' : 'moveTo'](p.x, p.y); } q.clip('nonzero'); q.imageSmoothingEnabled = false; q.drawImage(shrSkyC(), -80 - Math.round((t * 4) % 60), -170); q.globalCompositeOperation = 'lighter'; q.fillStyle = '#0d0926'; q.fillRect(-90, -70, 820, 500); q.restore();
  C.forEach((c, i) => { const n = Math.ceil(c.r * 4.4); for (let j = 0; j < n; j++) { const p = rim(c, j, n); let inn = false; for (let m = 0; m < C.length && !inn; m++) if (m !== i) { const d = C[m], z = 0.94; inn = Math.pow((p.x - d.x) / (d.r * z), 2) + Math.pow((p.y - d.y) / (d.r * 0.3 * z), 2) < 1; } if (!inn) { shrPx(q, p.x, p.y, shrHex(1.2 + (1 - c.g) * 4.2)); if (c.g > 0.6 && Math.sin(j / n * TAU) > 0) shrPx(q, p.x, p.y + 1, SHX[4]); } } });
  const v = e.v && View.of(e.v); if (v && v.st && v.p) { const now = e.at(T); for (let i = 3; i >= 1; i--) { const P = e.at(Math.max(e.t0, T - i * 0.055)); if (Math.abs(P.x - now.x) + Math.abs(P.y - now.y) < 6 * i) continue; sprDraw(q, v.st, Math.round(P.x), Math.round(P.y + (v.lift || 0)), { flip: v.flip, alpha: [0, 0.42, 0.26, 0.14][i] }); } }
}; FX_FLOOR.add('shrPool');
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
  const H = e.H(T), dx = e.B.x - H.x, dy = e.B.y - H.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, go = clamp((T - e.t0) / (e.L0 - e.t0), 0, 1), thr = clamp((T - e.L0) / 0.08, 0, 1), bk = clamp((T - e.L1 + 0.08 - i * 0.022) / 0.3, 0, 1), k4 = 4 - i;
  // (the point gets there first, the others close behind it; then on through, until they are strung out either side of them)
  const tip = lerp(24, d, Math.pow(go, 0.85)) + 30 * easeOut(thr), r = Math.max(6 + i * 11, tip - k4 * lerp(13, 15.5, thr)), w = go < 1 ? Math.sin(go * 9 - k4 * 0.7) * 15 * (1 - go) : Math.sin(i * 1.4 + T * 34) * 0.8 * clamp((T - e.L1 + 0.5) / 0.3, 0, 1);
  const turn = smooth(clamp((T - (e.L1 - 0.56) - i * 0.04) / 0.16, 0, 1)), an = Math.atan2(uy, ux) / D2R + (go < 1 ? Math.cos(go * 9 - k4 * 0.7) * 16 * (1 - go) : 0), o = { x: H.x + ux * r - uy * w, y: H.y + uy * r + ux * w, a: an + 180 * turn }; if (bk > 0) { const k = bk * bk * (1.6 - 0.6 * bk), E = e.E[i]; o.x = lerp(o.x, E.x, k); o.y = lerp(o.y, E.y, k) - 9 * Math.sin(k * Math.PI) * (i % 2 ? 1 : -0.6); } return o;
}
FX_KINDS.shrWhip = (q, e, u, dt, t) => {
  const T = shrDT(e, dt); if (T >= e.end) return; const P = [0, 1, 2, 3, 4].map(i => shrWhipAt(e, i, T)), mv = T < e.L0 + 0.1 || T > e.L1 - 0.1, go = clamp((T - e.t0) / (e.L0 - e.t0), 0, 1), k = mv ? 1 : T > e.L1 - 0.34 ? 1 : 0.6 + 0.2 * Math.sin(t * 9); let a = e.H(T); P.forEach((p, i) => { shrThread(q, a, p, t, k, i ? 0 : 30 * (1 - go) * Math.sin(go * 7) + (go >= 1 && T < e.L1 - 0.36 ? 5 + 2 * Math.sin(T * 7) : 0)); a = p; });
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
  const T = shrDT(e, dt); if (T >= e.end) return; for (let i = 0; i < 5; i++) { const p = shrRingAt(e, i, T); if ((p.z >= 0) !== front) continue; shrTail(q, p, shrRingAt(e, i, T - 0.03), 70, 3); shrLoose(q, p.x, p.y, p.a, i === 4); if (p.sh === 0 && T > e.t0 + 0.7) shrThread(q, { x: p.x + Math.cos(p.a * D2R) * 9, y: p.y + Math.sin(p.a * D2R) * 9 }, e.B, t, 0.2 + 0.5 * smooth(clamp((T - e.L[i] + 0.4) / 0.35, 0, 1))); }
  if (!front) { const on = clamp((T - e.t0 - 0.3) / 0.4, 0, 1) * (1 - clamp((T - e.back) / 0.2, 0, 1)); for (let i = 0; i < 74 * on; i++) { const a = i / 74 * TAU; if (hash2(i, Math.floor(t * 8), 3) < 0.4) continue; shrPx(q, e.B.x + Math.cos(a) * SHR_RX, e.B.y + 22 + Math.sin(a) * SHR_RY * 0.9, shrHex(3 + (i % 3))); } }
};
FX_KINDS.shrRing = shrRingDraw(true); FX_KINDS.shrRingB = shrRingDraw(false); FX_FLOOR.add('shrRingB');
// the thread from the hand to a piece, tight as that finger folds
FX_KINDS.shrStrings = (q, e, u, dt, t) => { const v = View.of(e.a.actor), T = shrDT(e, dt); if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v), H = z.w(z.G.handL); for (let i = 0; i < 5; i++) { const k = clamp((T - e.L[i] + 0.24) / 0.16, 0, 1) * (1 - clamp((T - e.L[i] - 0.03) / 0.12, 0, 1)); if (k > 0) shrThread(q, H, shrRingAt(e.ring, i, T), t, k * 0.8, 8 * (1 - k)); } };

// ---------------------------------------------------------------- Which One: the two that are only night
function shrFakeAt(e, T) { const p = Object.assign({}, poseAt(e.K, SHR_POSES, 'idle', Math.min(T, e.L + 0.1))), P = shrWhichAt(e.a, e.i, Math.min(T, e.L + 0.5)); p.eye = 0; p.fl = P.flip ? 1 : 0; p.T = Math.floor(T * 12) / 12; return { p, x: P.x, y: P.y, flip: P.flip, go: clamp((T - e.L - 0.09) / 0.42, 0, 1) }; }
const shrFakeDraw = front => (q, e, u, dt, t) => {
  const T = shrDT(e, dt), z = shrFakeAt(e, T), v = View.of(e.a.actor), E = e.E, st = E.st || (E.st = {}), C = v.cl && v.cl.snap; if ((z.y >= e.a.target.y) !== front || z.go >= 1) return; const key = Object.values(z.p).map(n => Math.round(n * 4)).join() + (C ? v.cl.f : ''); if (key !== E.key) { E.key = key; shrDraw(z.p, st, { cloth: C }); }
  const al = clamp((T - e.a.t0 - 0.74) / 0.1, 0, 1), lift = z.p.jy || 0; if (z.go <= 0) { for (let i = 3; i >= 0; i--) { const P = i ? shrWhichAt(e.a, e.i, T - i * 0.05) : z; if (i && Math.abs(P.x - z.x) + Math.abs(P.y - z.y) < 6 * i) continue; sprDraw(q, st, Math.round(P.x), Math.round(P.y - lift), { flip: z.flip, alpha: al * [1, 0.42, 0.26, 0.14][i] }); } return; }
  // cut through the air and gone: him in strips, each sliding its own way, with stars where he was
  const n = 22, h = st.h / n; q.imageSmoothingEnabled = false; for (let i = 0; i < n; i++) { const r = hash2(i, 3, e.seed), k = clamp(z.go * 1.5 - r * 0.5, 0, 1); if (k >= 1) continue; q.globalAlpha = 1 - k * 0.6; q.save(); q.translate(Math.round(z.x + (z.flip ? -1 : 1) * (r - 0.2) * 70 * k * k), 0); q.scale(z.flip ? -1 : 1, 1); q.drawImage(st.c, k > 0.25 ? st.w : 0, Math.floor(i * h), st.w, Math.ceil(h), st.ox, Math.round(z.y + st.oy + i * h), st.w, Math.ceil(Math.max(1, h * (1 - k)))); q.restore(); } q.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const r = j => hash2(i, j, e.seed), k = z.go; if (r(1) < k * 0.9) continue; shrPx(q, z.x + (r(2) - 0.4) * 54 + (r(5) - 0.4) * 50 * k, z.y - r(3) * 76 - 16 * k, shrHex(0.5 + k * 4 + r(4)), r(4) < 0.2 ? 2 : 1); }
};
FX_KINDS.shrFakeB = shrFakeDraw(false); FX_KINDS.shrFakeF = shrFakeDraw(true); FX_FLOOR.add('shrFakeB');
// the sweep behind a blade that is only night
FX_KINDS.shrArcF = (q, e, u, dt) => {
  const T = shrDT(e, dt), C = e.C || (e.C = []), add = s => { const p = Object.assign({}, poseAt(e.K, SHR_POSES, 'idle', s)), o = poseAt(e.K, SHR_POSES, 'idle', s - 0.03); let d = p.pa - o.pa; d -= Math.round(d / 360) * 360; p.bd += clamp(-d * 0.45, -36, 36) * (1 - 0.6 * (p.el || 0)); const G = shrRig(p), P = shrWhichAt(e.a, e.i, s), z = P.flip ? -1 : 1, w = c => ({ x: P.x + z * c.x, y: P.y + c.y - (p.jy || 0) }); C.push({ t: s, L: [w(G.grip), ...G.pc.map(w), w(G.tip)] }); };
  for (let s = e.at1 == null ? e.t0 : e.at1 + 0.005; s <= Math.min(T, e.T1); s += 0.005) { add(s); e.at1 = s; } shrSweep(q, C, T, 0.15);
};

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
// it lets go: the star itself, its longest arm out through their back (go: which way that is), and then drawn back into one point
FX_KINDS.shrNova = (q, e, u, dt, t) => {
  const g = easeOut(clamp(dt / 0.13, 0, 1)), off = clamp((dt - 0.24) / (e.life - 0.24), 0, 1), R = e.R, arms = e.arms || (e.arms = Array.from({ length: 12 }, (_, i) => ({ a: i * 30 * D2R + (hash2(i, 1, e.seed) - 0.5) * 0.16, l: i % 3 === 0 ? (i === (e.go < 0 ? 6 : 0) ? 3.4 : i === (e.go < 0 ? 0 : 6) ? 0.5 : 1) : 0.4 + 0.3 * hash2(i, 2, e.seed), w: i === (e.go < 0 ? 6 : 0) ? 1.7 : i % 3 === 0 ? 0.8 : 0.45 })).map(A => Object.assign(A, { c: Math.cos(A.a), s: Math.sin(A.a) })));
  const y0 = Math.max(-20, Math.floor(e.y - R * 1.3)), y1 = Math.min(350, Math.ceil(e.y + R * 1.3)), x0 = Math.max(-30, Math.floor(e.x - R * (e.go < 0 ? 3.5 : 1.4))), x1 = Math.min(670, Math.ceil(e.x + R * (e.go < 0 ? 1.4 : 3.5))), core = R * 0.24 * g * (1 - off * 0.8) + 0.1;
  for (let y = y0; y <= y1; y++) {
    let run = x0, c0 = -1; for (let x = x0; x <= x1 + 1; x++) {
      let c = -1; if (x <= x1) { const dx = x - e.x, dy = y - e.y, r = Math.hypot(dx, dy); let m = 1 - r / core, fa = 0; if (r > 4) for (const A of arms) { const al = dx * A.c + dy * A.s; if (al <= 0) continue; const f = al / (R * A.l * g); if (f >= 1 || f < off * 1.05 - 0.05) continue; const W = R * 0.16 * A.w * Math.pow(1 - f, 1.35) * (1 - off), k = 1 - Math.abs(-dx * A.s + dy * A.c) / (W + 0.01); if (k > m) { m = k; fa = f * A.l; } } if (m > 0) { const n = bzNoise(x / 3, y / 3 - t * 6, 9); if (m * 1.2 + n * 0.5 > 0.22 + off * 0.9) c = clamp(Math.round(4.6 + fa * 0.95 - m * 4.8 - (1 - off) * 0.6 + off * 1.6 + (n - 0.5) * 1.2), 0, 6); } }
      if (c !== c0) { if (c0 >= 0) { q.fillStyle = SHX[c0]; q.fillRect(run, y, x - run, 1); } run = x; c0 = c; }
    }
  }
};
// a flat wave of it along the ground
FX_KINDS.shrWash = (q, e, u, dt) => { const R = e.R * easeOut(u); for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, n = bzNoise(Math.cos(a) * 4 + 9, Math.sin(a) * 4 + dt * 3, 4); if (n < u * 0.75) continue; const r = R * (0.9 + 0.16 * n), h = 1 + (1 - u) * 9 * n * (Math.sin(a) > 0 ? 1 : 0.5); for (let j = 0; j < h; j++) shrPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.3 - j, shrHex(0.6 + u * 3.4 + j / h * 2.4), 2); } };

// ---------------------------------------------------------------- Between the Stars: night over everything
const SHR_STARS = Array.from({ length: 90 }, (_, i) => ({ x: 800 * hash2(i, 1, 71), y: -30 + 420 * hash2(i, 2, 71), b: hash2(i, 3, 71), p: hash2(i, 4, 71) }));
// the sky itself, painted once: black, a river of far stars across it from low left to high right, and cloud in the river. 800 x 440, it
// joins up with itself from side to side
function shrSkyC() {
  if (shrSkyC.c) return shrSkyC.c; const W = 800, H = 440, c = shrSkyC.c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), D = q.createImageData(W, H), C = ['#05040c', '#080716', '#0e0b22', '#171032', '#241543', '#38194e', '#552456', '#7a3560'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  const wn = (x, y, s, sd) => { const k = x / W, A = bzNoise(x / s, y / s, sd), B = bzNoise((x - W) / s, y / s, sd); return A * (1 - k) + B * k; }, by = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const mid = 272 + 48 * Math.sin(x / W * TAU + 2.2) + 12 * Math.sin(x / W * TAU * 3), d = (y - mid) / 88, n = wn(x, y, 46, 3) * 0.55 + wn(x, y, 19, 5) * 0.3 + wn(x, y, 8, 7) * 0.15, rift = Math.max(0, 1 - Math.abs(d + 0.12 + (wn(x, y, 60, 9) - 0.5) * 1.1) * 4.5) * 0.5;
    let v = Math.exp(-d * d) * (n * 1.9 - 0.34) - rift * n * 1.2 + 0.1 * n; v = clamp(v, 0, 1) * 7.4; let i = Math.floor(v + by[(y & 3) * 4 + (x & 3)] / 16); let p = C[clamp(i, 0, 7)]; const z = hash2(x, y, 31), th = 0.0035 + 0.03 * clamp(v / 5, 0, 1); if (z < th) { const b = hash2(x, y, 33); p = b > 0.93 ? [255, 243, 222] : b > 0.75 ? [255, 190, 170] : b > 0.4 ? [138, 126, 192] : [84, 72, 140]; }
    const o = (y * W + x) * 4; D.data[o] = p[0]; D.data[o + 1] = p[1]; D.data[o + 2] = p[2]; D.data[o + 3] = 255;
  }
  q.putImageData(D, 0, 0); return c;
}
function shrStars(q, t, dx = 0, dy = 0) {
  const c = shrSkyC(), m = ((-t * 4 + dx) % 800 + 800) % 800, X = Math.round(m) - 880; q.imageSmoothingEnabled = false; for (let x = X; x < 740; x += 800) q.drawImage(c, x, -40 + Math.round(dy));
  for (let i = 0; i < SHR_STARS.length; i++) { const s = SHR_STARS[i], x = ((s.x + m) % 800) - 80, y = s.y + dy, tw = 0.5 + 0.5 * Math.sin(t * (2 + 3 * s.p) + i * 2.1); if (s.b > 0.8) { const l = s.b > 0.93 ? 3 + 2 * tw : 1 + tw; for (let k = 1; k <= l; k++) for (const [a, b] of [[k, 0], [-k, 0], [0, k], [0, -k]]) shrPx(q, x + a, y + b, SHX[clamp(2 + k, 0, 5)]); } shrPx(q, x, y, SHX[s.b > 0.8 ? 0 : tw > 0.5 ? 1 : 3]); }
}
// night let out of the cloak: how far it has got (0 to 1), and a soft ragged edge to it
function shrNightEdge(q, cx, cy, R, t) { q.beginPath(); const n = 150; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), r = R * (0.82 + 0.26 * bzNoise(c * 2.2 + 5, s * 2.2 + t * 1.6, 6)) + 26 * (bzNoise(c * 9 + 20, s * 9 - t * 3, 8) - 0.5) + 10 * (bzNoise(c * 30 + 40, s * 30, 4) - 0.5); q.lineTo(Math.round(cx + c * r), Math.round(cy + s * r * 0.8)); } q.closePath(); }
FX_KINDS.shrNight = (q, e, u, dt, t) => {
  const T = e.t0 + dt, on = clamp(dt / 0.6, 0, 1), off = clamp((T - e.out) / 0.6, 0, 1), part = on < 1 || off > 0, k = on < 1 ? on * on * (3 - 2 * on) : 1 - off * off * (3 - 2 * off); q.save(); if (part) { const v = View.of(e.a.actor), cx = v ? v.x + 6 : 452, cy = v ? v.y - 34 : 250; shrNightEdge(q, cx, cy, 640 * k + 10, t); q.clip(); } if (k > 0.5) Stage.shrOff = true;
  shrStars(q, t); q.restore(); if (part) return;
  // the cut lights it, from one side to the other, and there he is, black against it
  for (const b of e.B) { const s = T - b.L; if (s < -0.02 || s > 0.3) continue; const k = clamp((s + 0.02) / 0.05, 0, 1), d = clamp((s - 0.07) / 0.23, 0, 1), h = Math.round(24 * (1 - d) * (1 - d)), cy = b.y - 34; for (let y = -h; y <= h; y++) { const f = Math.abs(y) / (h + 0.1), w = 700 * k * (1 - f * f * 0.25); q.fillStyle = shrHex(1.6 + f * 4 + d * 2.4 + (y & 1 ? 0.5 : 0)); q.fillRect(Math.round(b.x - w * 0.65), Math.round(cy + y), Math.round(w * 1.3), 1); } }
};
// (the field's own lamps and the light in its sky are drawn over everything: not while there is no field)
{ const f0 = Stage.drawFront; Stage.drawFront = function (g) { if (this.shrOff) { this.shrOff = false; return; } return f0.call(this, g); }; }
{ const g0 = Light.glow; Light.glow = function () { if (!Stage.shrOff) return g0.apply(this, arguments); const l = Stage.lanterns, s = Stage.sun; Stage.lanterns = []; Stage.sun = { x: -900, y: -900 }; try { return g0.apply(this, arguments); } finally { Stage.lanterns = l; Stage.sun = s; } }; }
FX_FLOOR.add('shrNight');

// ---------------------------------------------------------------- The Answer: the look, and the one piece
// a piece going home: a short bright line across the blade where the gap was
FX_KINDS.shrTick = (q, e, u) => { const v = View.of(e.u); if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v), c = z.G.pc[e.i]; if (!c) return; const P = z.w(c), a = (shrWA(z.s, c.a) + 90) * D2R, L = 13 * Math.pow(1 - u, 1.5); for (let i = -L; i <= L; i += 0.8) { const h = Math.abs(i) / 13; shrPx(q, P.x + Math.cos(a) * i, P.y + Math.sin(a) * i, shrHex(h * 3 + u * 2.4), h < 0.35 && u < 0.4 ? 2 : 1, h < 0.35 && u < 0.4 ? 2 : 1); } };
FX_KINDS.shrLook = (q, e, u, dt, t) => { const v = View.of(e.u), w = View.of(e.at); if (!v || !w || !v.p || v.p.lHx == null) return; const z = shrLive(v), E = z.w(z.G.eye), B = { x: w.x, y: w.y - 26 }, g = easeOut(clamp(u / 0.35, 0, 1)), o = clamp((u - 0.55) / 0.45, 0, 1), P = { x: lerp(E.x, B.x, o), y: lerp(E.y, B.y, o) }, Z = { x: lerp(E.x, B.x, g), y: lerp(E.y, B.y, g) }; shrThread(q, P, Z, t, 0.55 * (1 - o * 0.5)); if (g >= 1) shrStar(q, B.x, B.y, 9 * Math.sin(clamp((u - 0.3) / 0.7, 0, 1) * Math.PI), t, 1); };
FX_KINDS.shrDart = (q, e, u, dt, t) => {
  const T = shrDT(e, dt); if (T >= e.L + 0.43) return; const v = View.of(e.a.actor); if (!v || !v.p || v.p.lHx == null) return; const z = shrLive(v), H = z.w(z.G.pc[4]), B = e.B, L = e.L, far = { x: B.x - 64, y: B.y + 4 };
  const at = s => { if (s <= L) { const k = clamp((s - e.t0) / (L - e.t0), 0, 1); return { x: lerp(e.A.x, B.x, k), y: lerp(e.A.y, B.y, k) }; } const a = clamp((s - L) / 0.1, 0, 1), b = clamp((s - L - 0.12) / 0.28, 0, 1), F = { x: lerp(B.x, far.x, easeOut(a)), y: lerp(B.y, far.y, a) - 60 * Math.sin(b * Math.PI) }, k = b * b * (3 - 2 * b); return { x: lerp(F.x, H.x, k), y: lerp(F.y, H.y, k) }; };
  const p = at(T), o = at(T - 0.03), l = Math.hypot(p.x - o.x, p.y - o.y), an = T < L + 0.12 || l < 1 ? Math.atan2(B.y - e.A.y, B.x - e.A.x) / D2R : Math.atan2(p.y - o.y, p.x - o.x) / D2R; shrThread(q, z.w(z.G.pc[3]), p, t, 0.6, 10 * clamp((T - L) / 0.2, 0, 1)); shrTail(q, p, o, 90, 3); shrLoose(q, p.x, p.y, an, true);
};

// ---------------------------------------------------------------- the moves
ART.shroud.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p) return; const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], y0 = av.u.y, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 31 + k * 13) & 127, tl = a.lastL + (a.tailLate || 0);
  const light = (x, y, r, t0, life, al = 0.5, col = SHR_LT) => V.lights.push({ x, y, r, col, a: al * 0.7, t0, life }), shake = (t0, amp, len = 0.14) => { V.shake = { t0, amp, dir, len }; }, hit = (b, up = 24) => { const v = V.of(b.tgt || a.target); return v ? { x: v.u.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const arc = (k, t0, T1, o) => { if (due('arc' + k, t0)) Fx.kind('shrArc', Object.assign({ a, t0, T1, tail: 0.17, life: T1 - t0 + 0.75 }, o)); }, eye = (t0, T1) => { if (due('eye' + t0.toFixed(2), t0)) Fx.kind('shrEye', { a, t0, T1, life: T1 - t0 + 0.36 }); }, open = (c, T, o) => Fx.kind('shrOpen', Object.assign({ x: c.x, y: c.y, an: 0.2 * dir, L: 42, t0: T, life: 0.46, seed: sd(T * 5) }, o));
  const gash = (c, T, o = {}) => { if (o.big && Settings.motion !== 'reduced' && o.blink) Fx.kind('shrBlink', { x: c.x, y: c.y, an: o.an, t0: T, life: 0.19 }); Fx.kind('shrGash', Object.assign({ x: c.x, y: c.y, L: 40, w: 4.5, t0: T, life: o.big ? 0.62 : 0.44, seed: sd(T * 5) }, o)); };
  const shut = T => { for (let i = 0; i < 4; i++) if (due('st' + i + T.toFixed(2), T + i * 0.035)) play('shrClack', T + i * 0.035, { i: i === 3 ? 4 : i, soft: true }); };          // (the pieces slamming shut into one blade)
  const homeOf = id => shrRig(SHR_POSES[id]).pc.map(k => ({ x: av.u.x + dir * k.x, y: y0 + k.y, a: shrWA(dir, k.a) }));          // where the five pieces are in a pose held at home
  const leap = (at, land) => { if (due('lp', at)) { play('shrLeap', at); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 3, t0: at }); } if (due('ln', land)) { play('shrStep', land); for (const d of [-1, 1]) Fx.dust({ x: av.u.x, y: y0, dir: d, n: 3, t0: land }); } };

  if (id === 'shrWalk') {
    const L = E.L, c = hit(B[0]), K = T0 + 2.03; eye(T0 + 0.46, T0 + 0.86); eye(T0 + 1.88, T0 + 2.3); if (due('pl', T0 + 0.4)) { Fx.kind('shrPool', { a, v: a.actor, at: T => { const P = shrPt(a, T, true); return { x: P.x, y: P.y }; }, t0: T0 + 0.4, T1: T0 + 2.2, life: 2.3 }); play('shrRush', T0 + 0.46); play('shrBreath', T0 + 1); } shut(T0 + 1.56); arc(1, T0 + 1.92, T0 + 2.12, { tail: 0.2 }); if (due('sw', T0 + 1.95)) { play('shrFive', T0 + 1.95); play('shrRush', T0 + 1.9); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 8, t0: T0 + 1.94 }); }
    if (c && due('gl', K)) { Fx.kind('shrBlink', { x: c.x, y: c.y, an: -0.14 * -dir, t0: K, life: 0.19 }); Fx.kind('shrGlint', { x: c.x, y: c.y, r: 24, t0: K, life: 0.2 }); for (let i = 1; i < 4; i++) Fx.dust({ x: lerp(av.u.x, c.x, 0.7) + dir * i * 26, y: c.fy, dir: -dir, n: 3, t0: K + i * 0.02 }); }
    if (c && due('wt', T0 + 2.2)) Fx.kind('shrWait', { x: c.x, y: c.y, an: 0.14 * dir, L: 40, t0: T0 + 2.2, life: L - T0 - 2.2 });          // (it is there from that moment, waiting)
    SHR_CLK.forEach((d, i) => { if (due('ck' + i, L + d)) { play('shrClack', L + d, { i }); const P = shrPt(a, L + d, true), g = P.w(P.G.pc[Math.max(0, i - 1)]); Fx.sparks({ x: g.x, y: g.y, dx: 1, dy: -0.6, n: 4, speed: 70, t0: L + d, tones: SHX.slice(0, 4) }); } });
    if (c && due('cut', L)) { light(c.x, c.y, 130, L, 0.3, 0.8); shake(L, 6, 0.32); gash(c, L, { an: Math.PI + 0.14, L: 84, w: 9, n: 46, big: true, blink: true }); play('shrCut', L, { big: true }); } if (a.done) leap(tl + 0.66, tl + 1.18);
  }
  if (id === 'shrReach') {
    const c = hit(B[0]), s = T0 + 0.87; eye(T0 + 0.76, T0 + 1); if (due('dr', T0 + 0.2)) play('shrDrawS', T0 + 0.2); shut(T0 + 0.22); arc(1, T0 + 0.72, s, { tail: 0.12 });
    if (c && due('wh', s)) { const L0 = B[0].L, L1 = B[1].L; Fx.kind('shrWhip', { a, H: T => { const P = shrPt(a, T, true); return P.w(P.G.grip); }, E: homeOf('shRcE'), B: { x: c.x, y: c.y }, L0, L1, t0: s, end: L1 + 0.315, life: L1 + 1 - s }); play('shrFive', s, { far: true }); play('shrHum', L0 + 0.05, { dur: L1 - L0 - 0.3 }); play('shrPull', L1 - 0.12); play('shrDrawS', L1 - 0.4); }
    B.forEach((b, i) => { if (c && live(i) && due('h' + i, b.L)) { const A = Math.atan2(c.y - av.y + 48, c.x - av.x); gash(c, b.L, { an: i ? A + Math.PI : A, L: 30 + 22 * i, w: 3 + 2 * i, n: 16 + 16 * i, big: !!i }); light(c.x, c.y, 90 + 50 * i, b.L, 0.22, 0.7); shake(b.L, 2.6 + 2 * i, 0.2); play('shrCut', b.L, { i, big: !!i }); } }); for (let i = 0; i < 5; i++) if (due('sh' + i, E.L + 0.1 + i * 0.045)) play('shrClack', E.L + 0.1 + i * 0.045, { i });
  }
  if (id === 'shrHand') {
    const c = hit(B[0]), s = T0 + 0.63, L = B.map(b => b.L), back = E.L + 0.5; if (due('dr', T0 + 0.1)) play('shrDrawS', T0 + 0.1);
    if (c && due('go', s)) { const P = shrPt(a, s - 0.005, true), S = P.G.pc.map(k => ({ ...P.w(k), a: shrWA(P.s, k.a) })), ring = { a, B: a.shrRB = { x: c.x, y: c.y }, S, E: homeOf('shHdG'), L, back, t0: s, end: E.L + 0.935, life: back + 1.2 - s }; Fx.kind('shrRing', Object.assign({}, ring)); Fx.kind('shrRingB', Object.assign({}, ring)); Fx.kind('shrStrings', { a, ring, L, t0: s, life: back - s }); play('shrLet', s); play('shrHum', s + 0.4, { dur: E.L - s - 0.5, low: true }); }
    if (a.shrRB && !a.done) { const w = V.of(a.target); if (w && w.u.side === 'hero') { a.shrRB.x += (w.u.x - a.shrRB.x) * 0.2; a.shrRB.y += (w.u.y - 24 - a.shrRB.y) * 0.2; } }          // (when one of them falls the ring goes to the next)
    B.forEach((b, i) => { if (due('fg' + i, b.L - 0.16)) play('shrFinger', b.L - 0.16, { i }); if (c && live(i) && due('h' + i, b.L)) { const th = shrRingA({ t0: s }, i, b.L - 0.2), big = i === 4; Fx.kind('shrOpen', { x: c.x, y: c.y, an: Math.atan2(Math.sin(th) * SHR_RY, Math.cos(th) * SHR_RX), L: big ? 70 : 40, gap: big ? 5 : 2.2, w: big ? 1.5 : 0.8, n: big ? 30 : 10, t0: b.L, life: big ? 0.6 : 0.34, seed: sd(i) }); light(c.x, c.y, big ? 150 : 70, b.L, 0.26, 0.7); shake(b.L, big ? 4.2 : 1.3); play('shrCut', b.L, { i, big }); } });
    for (let i = 0; i < 5; i++) if (due('bk' + i, back + 0.36 + i * 0.03)) play('shrClack', back + 0.36 + i * 0.03, { i });
  }
  if (id === 'shrWhich' && a.shrW) {
    const W = a.shrW, L = E.L, c = hit(B[0]), AN = W.st.map(s => [Math.PI - 1.15, -0.3, 0.62][s]), at = i => T => shrWhichAt(a, i, T);
    if (due('sp', T0 + 0.7)) { play('shrPart', T0 + 0.66); play('shrRush', T0 + 0.74); Fx.kind('shrMotes', { x: av.x, y: y0 - 36, w: 40, h: 60, n: 60, up: 20, sp: 140, t0: T0 + 0.7, life: 0.9, seed: 5 }); light(av.x, y0 - 36, 110, T0 + 0.7, 0.4, 0.5); for (const d of [-1, 1]) Fx.dust({ x: av.x, y: y0, dir: d, n: 5, t0: T0 + 0.74 }); }
    if (due('sh', T0 + 1.72)) for (let i = 0; i < 3; i++) play('shrClack', T0 + 1.72 + i * 0.06, { i: 4 });          // (three swords shut, all but together)
    W.hit.forEach((H, i) => {
      const me = i === W.real; if (due('pl' + i, T0 + 0.74)) Fx.kind('shrPool', { a, v: me ? a.actor : null, at: at(i), R: 25, t0: T0 + 0.74, T1: H + 0.1, life: H - T0 + 0.6 });
      if (!me && due('fk' + i, T0 + 0.7)) { const K = shrWhichKeys(H, T0, W.way[i], false).map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] })), o = { a, K, i, L: H, E: {}, t0: T0 + 0.7, life: H + 1.2 - T0, seed: sd(i) }; K.move = a.move; Fx.kind('shrFakeB', Object.assign({}, o)); Fx.kind('shrFakeF', Object.assign({}, o)); Fx.kind('shrArcF', { a, K, i, t0: H - 0.15, T1: H + 0.1, life: 0.9 }); }
      if (due('ds' + i, H - 0.16)) play('shrRush', H - 0.16); if (due('sw' + i, H - 0.07)) play('shrFive', H - 0.07, { thin: !me }); if (me || !c) return;
      // (it goes through them and does nothing: only a line, left there)
      if (H < L && due('ln' + i, H)) { play('shrGone', H); Fx.kind('shrWait', { x: c.x, y: c.y, an: AN[i], L: 62, t0: H, life: L - H }); Fx.kind('shrGlint', { x: c.x, y: c.y, r: 12, t0: H, life: 0.2 }); light(c.x, c.y, 70, H, 0.2, 0.5); }
    });
    if (due('see', L - 0.42)) { const P = shrPt(a, L - 0.3, true), Q = P.w(P.G.eye); play('shrSee', L - 0.42); Fx.kind('shrGlint', { x: Q.x, y: Q.y, r: 22, t0: L - 0.42, life: 0.32 }); light(Q.x, Q.y, 60, L - 0.42, 0.3, 0.6); } eye(L - 0.3, L + 0.4); arc(1, L - 0.15, L + 0.12);
    // all three lines open at once
    if (c && live(0) && due('h', L)) { [0, 1, 2].forEach(i => gash(c, L + (i === W.real ? 0 : 0.03), { an: AN[i], L: i === W.real ? 92 : 74, w: i === W.real ? 10 : 6.5, n: 30, big: true, blink: i === W.real })); Fx.kind('shrGlint', { x: c.x, y: c.y, r: 34, t0: L, life: 0.24 }); light(c.x, c.y, 170, L, 0.34, 0.8); shake(L, 7, 0.34); play('shrCut', L, { big: true }); play('shrCut', L + 0.04, { i: 2 }); for (const d of [-1, 1]) Fx.dust({ x: c.x + d * 14, y: c.fy, dir: d, n: 6, t0: L + 0.05 }); } if (a.done) leap(tl + 0.7, tl + 1.2);
  }
  if (id === 'shrStar') {
    const L = E.L, c = hit(B[0]), s = T0 + 0.42, ct = T0 + 1.04; if (due('fl', s)) { Fx.kind('shrFallS', { a, A: { x: av.u.x + 96, y: 8 }, L: ct, t0: s, life: ct - s + 0.3 }); play('shrTwinkle', s); play('shrComing', ct - 0.36); } if (due('ct', ct)) { Fx.kind('shrHeld', { a, L: L + 0.02, t0: ct, life: L - ct + 0.07 }); play('shrCatch', ct); light(av.u.x - 10, y0 - 84, 130, ct, 0.16, 0.7); shake(ct, 2.4); play('shrBurn', ct, { dur: L - ct }); }
    for (let i = 0; i < 8; i++) { const T = ct + 0.1 + i * (L - ct - 0.1) / 8; if (due('lg' + i, T)) { const H = shrPalm(av); light(H.x, H.y, 96, T, 0.2, 0.55); } } if (due('sc', T0 + 1.5)) Fx.kind('shrScore', { a, T1: L, t0: T0 + 1.5, life: 2.4 }); if (due('rn', T0 + 1.62)) { play('shrRush', T0 + 1.62); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 6, t0: T0 + 1.62 }); } eye(T0 + 1.6, L + 0.1);
    if (c && due('tc', L)) { Fx.kind('shrBlink', { x: c.x, y: c.y, an: 0, t0: L, life: 0.19 }); Fx.kind('shrGlint', { x: c.x + 8, y: c.y, r: 34, t0: L, life: 0.22 }); shake(L, 3, 0.1); play('shrCatch', L); }
    const N = L + 0.14; if (c && due('nv', N)) { const d = -dir > 0 ? -1 : 1; Fx.kind('shrNova', { x: c.x - d * 4, y: c.y, R: 74, go: dir, t0: N, life: 0.6, seed: 5 }); Fx.kind('shrWash', { x: c.x, y: c.fy, R: 110, t0: N + 0.02, life: 0.5 }); Fx.kind('shrMotes', { x: c.x + dir * 50, y: c.y, w: 90, h: 40, n: 60, up: 60, sp: 260, t0: N + 0.04, life: 1.1, seed: 7 }); Fx.kind('pgCrack', { x: c.x + 18, y: c.fy + 2, dir, len: 110, n: 5, w: 3, t0: N, life: 1.6, seed: 4 }); light(c.x, c.y, 220, N, 0.36, 0.6); shake(N, 8, 0.45); play('shrNova', N); } if (a.done) leap(tl + 1.22, tl + 1.56);
  }
  if (id === 'shrDark') {
    const s = T0 + 0.64, out = E.L + 1; if (due('nt', s)) { Fx.kind('shrNight', { a, out, B: B.map(b => { const c = hit(b); return { L: b.L, x: c.x, y: c.fy }; }), t0: s, life: out + 0.5 - s }); play('shrNightS', s); }
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (due('bh' + i, L - 0.5)) play('shrBreath', L - 0.5); arc('d' + i, L - 0.13, L + 0.12); eye(L - 0.1, L + 0.24); shut(L - 0.3); if (due('sw' + i, L - 0.06)) play('shrFive', L - 0.06); if (c && live(i) && due('h' + i, L)) { gash(c, L, { L: 60, w: 6.5, n: 30, an: i === 1 ? Math.PI + 0.45 : Math.PI - 1.05, big: true }); shake(L, 4.4 + i * 0.8, 0.26); light(c.x, c.y, 130, L, 0.3, 0.8); play('shrCut', L, { i, big: i === B.length - 1 }); } }); if (due('bk', out)) play('shrNightS', out, { back: true });
  }
  if (id === 'shrAnswer') {
    const L = E.L, c = hit(B[0]), s = T0 + 0.63; if (due('lk', T0 + 0.12)) { Fx.kind('shrLook', { u: a.actor, at: a.target, t0: T0 + 0.12, life: 0.44 }); play('shrSee', T0 + 0.12); } arc(1, T0 + 0.5, s + 0.02, { tail: 0.12 }); if (c && due('dt', s)) { const P = shrPt(a, s), A = P.w(P.G.pc[4]); Fx.kind('shrDart', { a, A, B: { x: c.x, y: c.y }, L, t0: s, life: L + 1 - s }); play('shrFive', s, { thin: true }); }
    if (c && live(0) && due('h', L)) { gash(c, L, { an: Math.PI, L: 46, w: 4, n: 20 }); light(c.x, c.y, 90, L, 0.24, 0.7); shake(L, 2.6); play('shrCut', L); } if (due('cl', L + 0.42)) play('shrClack', L + 0.42, { i: 4 });
  }
  if (this.actFx2) this.actFx2(V, a, t, due, dir, { light, shake, hit, arc, eye, open, gash, shut, leap, play, live, sd, E, B, T0, y0, tl, av });
};

// ---------------------------------------------------------------- his eye on someone, the camera, and where the real one is in Which One
const shrWin = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
{
  const on0 = View.on;
  View.on = function (e) { const r = on0.call(this, e); if (e.type === 'shrShut' || e.type === 'shrOpen') shrBlade(this, e); return r; };
  // the pieces shutting (or falling open), one after another; and when the last one is in, he looks at whoever did it
  const shrBlade = (V, e) => {
    const v = V.of(e.unit), t = e.t == null ? V.F.t : e.t, sh = e.type === 'shrShut', k = Math.abs(e.from - e.n); if (!v) return; if (!k && !sh) return; v.shrO = { from: e.from, to: e.n, t0: t + (sh ? 0.06 : 0.12), gap: sh ? 0.13 : 0.07, dur: sh ? 0.05 : 0.3 };
    if (!sh) { if (e.how !== 'start') Sfx.play('shrFan', 0.1); return; } for (let i = 0; i < k; i++) { const j = 5 - e.from + i, T = t + 0.1 + i * 0.13; Sfx.play('shrClack', 0.1 + i * 0.13, { i: j }); Fx.kind('shrTick', { u: e.unit, i: j, t0: T, life: 0.3 }); }
    if (e.n <= 0 && e.by) { const T = 0.1 + k * 0.13; Fx.kind('shrLook', { u: e.unit, at: e.by, t0: t + T, life: 0.6 }); Sfx.play('shrSee', T); }
  };
  const win = shrWin, R0 = View.rate0, A = ART.shroud;
  A.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced') return null; if (A.cineCam2) { const r = A.cineCam2(V, a, t, c); if (r) return r; } const s = t - a.t0, v = V.of(a.actor), w = V.of(a.target); if (!v || !w || !a.blows.length) return null; const L = a.blows[a.blows.length - 1].L - a.t0, f = (k, x, y, z) => (k <= 0 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) });
    if (a.id === 'shrWalk') return f(win(s, 1.5, L + 0.12, 0.7, 0.5), (v.x + w.u.x) / 2, w.u.y - 40, 1.9 + 0.25 * smooth(clamp((s - 2.4) / 0.8, 0, 1)));
    if (a.id === 'shrWhich') return f(win(s, 0.9, L + 0.5, 0.8, 0.5), w.u.x + 8, w.u.y - 34, 1.5 + 0.2 * smooth(clamp((s - 1.9) / Math.max(0.3, L - 2), 0, 1)) + 0.16 * smooth(clamp((s - L + 0.06) / 0.1, 0, 1)));
    if (a.id === 'shrStar') return f(win(s, L - 0.4, L + 0.5, 0.4, 0.6) * 0.85, lerp(w.u.x, v.x, 0.4), w.u.y - 42, 1.5 + 0.2 * smooth(clamp((s - L + 0.06) / 0.1, 0, 1)));
    if (a.id === 'shrHand') return f(win(s, 1, L + 0.1, 0.6, 0.5) * 0.8, lerp(w.u.x, v.x, 0.42), w.u.y - 44, 1.4);
    if (a.id === 'shrDark') return f(win(s, 0.5, L + 1.2, 0.5, 0.5), 320, 180, 1); return null;
  };
  A.cineDark = function (V, a, t) { if (A.cineDark2) { const r = A.cineDark2(V, a, t); if (r) return r; } const s = t - a.t0, L = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 0; return a.id === 'shrWalk' ? 0.5 * win(s, 1.6, L, 0.6, 0.12) : a.id === 'shrHand' ? 0.4 * win(s, 0.7, L, 0.5, 0.2) : a.id === 'shrStar' ? 0.42 * win(s, 0.4, L - 0.04, 0.4, 0.3) : a.id === 'shrWhich' ? 0.6 * win(s, 0.4, L + 0.1, 0.5, 0.3) : 0; };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || !shrIs(a.actor) || Settings.motion === 'reduced') return r; const s = t - a.t0; let k = 1; if (a.id === 'shrWalk') k = lerp(1, 0.4, win(s, 1.99, 2.06, 0.03, 0.06)); else if (a.id === 'shrStar') { const l = a.blows[0].L - a.t0; k = lerp(1, 0.28, win(s, l + 0.16, l + 0.24, 0.02, 0.1)); } else if (a.id === 'shrWhich') { const l = a.blows[0].L - a.t0; k = lerp(1, 0.35, win(s, l + 0.02, l + 0.11, 0.02, 0.08)); } else if (A.rate2) k = A.rate2(a, s, t); return r * k; };
  const lane = (v, t) => { const a = View.F && View.F.act; if (!a || a.id !== 'shrWhich' || a.actor !== v.u || !a.shrW) return null; const P = shrWhichAt(a, a.shrW.real, View.dispTime(a, t)); return { x: Math.round(P.x), y: Math.round(P.y), up: 0, flip: P.flip }; };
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
