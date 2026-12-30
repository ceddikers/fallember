'use strict';
// THE QUICKSCALE, again (area 1's rare runaway): plan 90. Its rules are in quickscale-moves.js, its first body in quickscale.js, its sounds in quickscale-fx.js.
// It never hits anyone. The whole fight is one question: did you see it move? So it's dead still, dead still, and then somewhere else, with the dust still hanging where it was.
// Studied: skinks and zebra-tailed lizards on hot ground. The body bends in an S, the forelegs fold back at full speed, it stops with the head up first and the tail last. A band of quicksilver scales on its
// back lies dull while it's still, and turns to light the moment it moves.
//
//   up 0..1 on its hind legs   fold the forelegs along the body   flat ribs spread   sb a bend in the body   dull how far the band has gone out, head to tail   gr its color goes over to the ground's   lf, lg two feet lifted
//   reQkPath   where it ran: a thread of dust, toe prints, and the band's light, all of it gone from the back first       reQkShine   sun off its back, sliding over the ground and up somebody
const REQK_S = 2.2, REQK_T = { hide: ['#0b0c13', '#1b1e28', '#31374a', '#566179'], near: ['#12141d', '#2a2f3e', '#4b5469', '#8490a8'], pale: ['#4d4550', '#7e7476', '#b3a698', '#e0d3ba'], off: ['#0d0e15', '#1f2330', '#363d50', '#525c72'], on: ['#46587c', '#8ea6cc', '#dfeaf8', '#ffffff'] };
const REQK_C = ['chan', 'up', 'fold', 'flat', 'sb', 'dull', 'gr', 'lf', 'lg'].slice(1);
for (const c of REQK_C) QS_BASE[c] = 0; for (const n in QS_POSES) for (const c of REQK_C) if (QS_POSES[n][c] === undefined) QS_POSES[n][c] = 0;

const reQkRig = p => {
  const up = clamp(p.up, 0, 1), run = Math.max(0, p.run), scr = Math.max(0, p.scr), mv = Math.max(run, scr), q = p.q || 0, ph = (p.gait || 0) * TAU + scr * q * TAU * 9, lo = clamp(p.loose, 0, 1), S = REQK_S, yr = p.yaw * D2R, cy = Math.cos(yr), sy = Math.sin(yr);
  const h = Math.max(1.5, 3.5 + p.rise - 2.1 * clamp(p.crouch, -0.5, 1) - 0.6 * p.flat), a = (p.lean + 60 * up) * D2R, ca = Math.cos(a), sa = Math.sin(a), tr = p.tumble * D2R, ct = Math.cos(tr), st = Math.sin(tr), hip = { x: -5 + p.bx + 1.4 * up, y: -h - 1.2 * up };
  const bend = x => 1.5 * p.sb * Math.sin(x * 0.4 + 0.7) + 1.35 * mv * (1 - 0.6 * up) * Math.sin(ph + x * 0.4);
  const W = (x, y, z) => { const y1 = y * ct - z * st, z1 = y * st + z * ct, dx = x + 5; return { x: hip.x + dx * ca + y1 * sa, y: hip.y - dx * sa + y1 * ca, z: z1 + bend(x) * (1 - lo * 0.4) }; };
  const V = b => ({ x: (-b.x * cy + b.z * sy) * S, y: b.y * S + (b.x * sy + b.z * cy) * S * 0.36 }), N = W(9.4, -0.5, 0), ha = (p.head + p.lean * 0.35 * (1 - up) + 4 * up) * D2R, hy = p.hyaw * D2R, cH = Math.cos(ha), sH = Math.sin(ha);
  const H = (x, y, z) => { const y0 = y * ct - z * st, z0 = y * st + z * ct, x1 = x * cH + y0 * sH, y1 = -x * sH + y0 * cH; return { x: N.x + x1 * Math.cos(hy) - z0 * Math.sin(hy), y: N.y + y1, z: N.z + x1 * Math.sin(hy) + z0 * Math.cos(hy) }; };
  const leg = (x0, s, o, front) => {
    const top = W(x0, 0.7, s * 1.3), sx = (front ? 2.6 : 3.1 + 2.6 * up) * mv * Math.sin(ph + o), li = Math.max(0, Math.cos(ph + o)) * (1.5 + 2.4 * up) * mv + 1.7 * ((front === (s > 0)) ? p.lf : p.lg), kk = p.kick * Math.sin(q * 19 + o * 2 + s);
    let f = { x: x0 + (front ? 1.7 : 0.2 + 2.2 * up) + sx + p.bx * 0.4, y: -li, z: s * (5 + 1.2 * p.flat + 0.5 * p.crouch - 2.6 * up) }; const mix = (g, k) => { if (k > 0) f = { x: lerp(f.x, g.x, k), y: lerp(f.y, g.y, k), z: lerp(f.z, g.z, k) }; };
    if (front) { mix(W(x0 + 1.5, 3.2, s * 1.2), up * (1 - p.fold)); mix(W(x0 - 3.2, 1.3, s * 1.7), p.fold); } mix(W(x0 + (front ? 1.6 : -1.2) + kk, 3 + kk * 0.6, s * 3), lo);
    const b = front ? -1.1 : 1.3, e = { x: lerp(top.x, f.x, 0.5) + b * (1 - lo * 0.6), y: lerp(Math.min(lerp(top.y, f.y, 0.42), f.y - 0.9) - 0.3, Math.min(top.y - 0.5, f.y - 1.4), (1 - up) * (1 - lo) * 0.85), z: lerp(top.z, f.z, 0.8) }; return { top, e, f, front, s };
  };
  const L = { fN: leg(5.4, 1, 0, true), fF: leg(5.4, -1, Math.PI, true), hN: leg(-5, 1, Math.PI, false), hF: leg(-5, -1, 0, false) }, T = [W(-7.2, 0.1, 0)], tA = p.tail * D2R, bk = a * (up > 0.3 ? 0.12 : 0);
  for (let i = 0; i < 13; i++) { const k = i / 12, l = T[i], g = up > 0.02 ? -0.16 + 0.3 * k - 0.1 * p.tailUp * k + (1 - up) * 0.3 : Math.max(-0.05, 0.42 - i * 0.12) - p.tailUp * 0.085 * (0.35 + k), sd = tA * (0.25 + k * 0.6) + p.curl * k * k * 1.5 + 0.34 * mv * (1 - 0.7 * up) * Math.sin(ph - 2.2 - i * 0.5) + bk, n = { x: l.x - 1.95 * Math.cos(g) * Math.cos(sd), y: l.y + 1.95 * Math.sin(g), z: l.z + 1.95 * Math.cos(g) * Math.sin(sd) }; if (lo < 0.5 && n.y > -0.5) n.y = -0.5; T.push(n); }
  return { W, H, V, L, T, cy, sy, ph, h };
};
const reQkRamp = (A, B, k) => (k < 0.02 ? A : A.map((c, i) => { const a = hexRGB(c), b = hexRGB(B[i]); return '#' + a.map((v, j) => Math.round(lerp(v, b[j], k)).toString(16).padStart(2, '0')).join(''); }));
const reQkPaint = p => {
  const R = reQkRig(p), { W, H, V, L, T, cy } = R, S = REQK_S, C = REQK_T, near = cy >= 0 ? 'N' : 'F', far = cy >= 0 ? 'F' : 'N', G0 = p.gr > 0.02 ? RE_G() : null, G = G0 && [G0[0], G0[1], G0[2], G0[3]], tone = (A, d = 0) => clbRamp(G ? reQkRamp(A, d ? [G[1], G[2], G[3], G0[4] || G[3]] : G, p.gr * 0.8) : A), hide = tone(C.hide), lit = tone(C.near, 1), pale = tone(C.pale, 1), fl = clamp(p.flash, 0, 1.4), over = Math.cos(p.tumble * D2R) < 0;
  prBegin(-96, -76, 96, 22);
  const leg = (l, r) => { const a = V(l.top), e = V(l.e), f = V(l.f), w = l.front ? 0.9 : 1.2; prPart(); prCap(a, e, w * 1.15 * S * 0.8, w * 0.78 * S * 0.8, r); prCap(e, f, w * 0.72 * S * 0.8, 0.95, r); for (const k of [-1, 0, 1]) { const z = V({ x: l.f.x + (l.front ? 1.5 : k > 0 ? 0.2 : 1.1) * (1 - Math.abs(k) * 0.2), y: Math.min(0, l.f.y), z: l.f.z + k * 0.9 + (l.front ? 0 : l.s * 0.8) }); prLine(f, z, r.l); } };
  leg(L['h' + far], hide); leg(L['f' + far], hide);
  { const Q = T.map(V); prPart(); prChain(Q, T.map((_, i) => Math.max(0.7, (1.5 - i * 0.105) * S * 0.92)), hide); }
  const sp = [[8.4, 1.3], [6.4, 1.75], [3.6, 1.75], [0.4, 1.5], [-2.8, 1.65], [-5.4, 1.6], [-7.2, 1.35]], fw = 0.9 * p.flat, ch = (dy, r, z, ramp, i0 = 0, i1 = 7) => { prPart(); const q = sp.slice(i0, i1); prChain(q.map(([x, w]) => V(W(x, dy, z * w))), q.map(([, w]) => w * r * S), ramp); };
  if (p.flat > 0.05) for (const s of [-1, 1]) ch(0.5, 0.8, s * fw, hide);          // (pressed flat, its ribs go out to the sides)
  if (over) { ch(-0.1, 1, 0, hide); ch(0.45, 0.8, 0, pale); } else { ch(0.62, 0.86, 0, pale); ch(-0.28, 0.94, 0, hide); }
  // the neck and the head: a clear wedge, broad at the cheeks, a pale throat under it
  { prPart(); prCap(V(W(7.6, 0.6, 0)), V(H(0.6, 0.95, 0)), 1.2 * S, 1.05 * S, pale); prCap(V(H(0.4, 0.85, 0)), V(H(4.0, 0.9 + 0.7 * p.jaw, 0)), 1.02 * S, 0.5 * S, pale); prPart(); prCap(V(W(7.8, -0.3, 0)), V(H(0.5, -0.1, 0)), 1.35 * S, 1.36 * S, hide); prCap(V(H(0.5, -0.12, 0)), V(H(2.3, -0.1, 0)), 1.42 * S, 1.2 * S, hide); prCap(V(H(2.3, -0.1, 0)), V(H(4.6, 0.25, 0)), 1.15 * S, 0.62 * S, hide); }
  leg(L['h' + near], lit); leg(L['f' + near], lit);
  // the quicksilver: a strip from its crown to half way down its tail. Lifted, it's metal with the sun on it
  if (!over) { const B = [[H(2.6, -1.05, 0), 0.42], [H(0.4, -1.3, 0), 0.62], ...sp.slice(0, 7).map(([x, w]) => [W(x, -w * 1.02 - 0.24 * Math.min(1, fl), 0), 0.74]), ...T.slice(1, 8).map((q, i) => [{ x: q.x, y: q.y - (1.4 - i * 0.1) * 0.8, z: q.z }, 0.68 - i * 0.07])], Q = B.map(([q]) => V(q)), n = B.length, gl = (((p.q || 0) * 1.9 + (p.gait || 0) * 0.35) % 1.5) - 0.25;
    prPart(); prNoRim(); for (let i = 0; i < n - 1; i++) { const k = i / (n - 2), out = clamp((p.dull * 1.15 - k) * 6, 0, 1), g = Math.exp(-(((k - gl) / 0.13) ** 2)) * clamp(fl * 1.3 - 0.2, 0, 1), v = clamp(0.32 + fl * 0.62 + g * 0.5, 0, 1) * (1 - out), r = tone(reQkRamp(C.off, C.on, Math.round(v * 5) / 5)); prCap(Q[i], Q[i + 1], B[i][1] * S, B[i + 1][1] * S, r, 0.8); const m = Math.max(1, Math.round(Math.hypot(Q[i + 1].x - Q[i].x, Q[i + 1].y - Q[i].y) / 2.6)); for (let j = 0; j < m; j++) { const c = clbMix(Q[i], Q[i + 1], (j + 0.5) / m); prDot({ x: c.x, y: c.y + 1 }, r.d); if (v > 0.55 && (i + j) % 2) prDot({ x: c.x + 1, y: c.y - 1 }, r.h); } } }
  // the eye: a dark bead in a light ring. It's the one thing of it that never goes out
  const eye = s => { const a = V(H(2.1, -0.62, s * 1.05)), c = V(H(2.1, -0.62, 0)); if ((s > 0 ? 1 : -1) * Math.cos((p.yaw + p.hyaw) * D2R) < -0.05) return; prPart(); prNoRim(); void c; const x = Math.round(a.x), y = Math.round(a.y), P = (i, j, k) => prDot({ x: x + i + 0.5, y: y + j + 0.5 }, k); if (p.reShut > 0.5) { for (let i = -1; i < 2; i++) P(i, 0, hide.h); return; } for (const [i, j] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [0, 1]]) P(i, j, PK(j < 0 ? '#e9e2c4' : '#b9ae90')); P(0, 0, PK('#05060a')); P(-1, -1, PK('#ffffff')); };
  eye(-1); eye(1);
  prLine(V(H(1.4, 0.62, cy >= 0 ? 0.9 : -0.9)), V(H(4.5, 0.62 + 0.3 * p.jaw, 0)), hide.d);
  if (p.tongue > 0.05) { const a = V(H(4.7, 0.6, 0)), b = V(H(4.8 + 3.2 * p.tongue, 0.8, 0)); prPart(); prNoRim(); prLine(a, b, PK('#8a3a50')); for (const s of [-1, 1]) prDot({ x: b.x + Math.sign(b.x - a.x), y: b.y + s }, PK('#c86878')); }
  return R;
};

// { P(k): the way, n: how long, run, side bends, seed, dust: 0..1, band: how high its back is, cut: where the light stays }
FX_KINDS.reQkPath = (q, e, u, dt) => {
  if (dt < 0) return; const G = RE_G(), k1 = clamp(dt / e.run, 0, 1), L = e.L || (e.L = Math.max(8, Math.hypot(e.x1 - e.x0, e.y1 - e.y0))), ux = (e.x1 - e.x0) / L, uy = (e.y1 - e.y0) / L, sd = e.seed || 1, at = i => [e.x0 + ux * i, e.y0 + uy * i + 1.6 * Math.sin(i * 0.2 + sd)], N = Math.round(L);
  for (let i = 0; i < N; i++) { const k = i / N, s = dt - k * e.run; if (s < 0) break; const [x, y] = at(i), X = Math.round(x);
    if (i % 9 === 0) { const o = 1 - clamp((s - 1.1) / 0.8, 0, 1), sg = (i / 9) & 1 ? 1 : -1, Y = Math.round(y + sg * 4); if (o > 0) for (const [a, b] of [[0, 0], [1, -1], [2, 0], [1, 1]]) if (hash2(i + a, b, sd) < o) { q.fillStyle = G[0]; q.fillRect(X + a, Y + b, 1, 1); if (a === 1) { q.fillStyle = G[3]; q.fillRect(X + a, Y + b + 1, 1, 1); } } }
    if (s < 0.62) { const f = s / 0.62, n = A2FX.vn(i * 0.13, sd, 3), h = (e.dust == null ? 6 : e.dust) * (0.35 + n) * Math.min(1, s / 0.05) * (1 - 0.3 * f), up = 3 * f; for (let j = 0; j < h; j++) { if (hash2(X, j, sd + 7) < f * 1.25 || hash2(i, j, sd) < 0.25) continue; q.fillStyle = G[j > h - 1.6 ? 4 : j > h * 0.4 ? 3 : 2]; q.fillRect(Math.round(x - ux * f * 7 * n), Math.round(y - up - j), 1, 1); } }
    const b = 0.2 + 0.12 * k; if (e.band && s < b) { const f = s / b, Y = Math.round(y - e.band + Math.sin(i * 0.2 + sd) * 1.2), w = f < 0.25 ? 3 : f < 0.6 ? 2 : 1; if (f > 0.6 && hash2(i >> 1, 3, sd) < (f - 0.6) * 2.5) continue; for (let j = 0; j < w; j++) { q.fillStyle = f < 0.3 ? (j === 1 ? '#ffffff' : j ? '#7d94b8' : '#cfdcee') : j ? '#4a5c80' : f < 0.65 ? '#b4c6e0' : '#7d94b8'; q.fillRect(X, Y + j, 1, 1); } } }
  // pebbles beside the way: they roll on a little after it's long past
  for (let i = 0; i < 7; i++) { const h = j => hash2(i, j, sd + 3), k = h(1), s = dt - k * e.run - 0.03; if (s < 0 || s > 1.6) continue; const [x, y] = at(k * N), r = easeOut(clamp(s / 0.45, 0, 1)) * (4 + 6 * h(2)), X = Math.round(x + ux * r), Y = Math.round(y + (h(3) > 0.5 ? 6 : -5) + 2 * h(4)); q.fillStyle = G[0]; q.fillRect(X, Y + 1, 2, 1); q.fillStyle = G[3]; q.fillRect(X, Y, 2, 1); if (Math.floor(r) % 2) { q.fillStyle = G[4]; q.fillRect(X, Y, 1, 1); } }
};
// a patch of sun off its back: over the ground, then up whoever it's looking at, and off
FX_KINDS.reQkShine = (q, e, u, dt) => { const k = smooth(clamp(dt / e.life, 0, 1)), g = 0.62, X = k < g ? lerp(e.x0, e.x1, k / g) : e.x1 + (k - g) * 14, Y = k < g ? lerp(e.y0, e.y1, k / g) : e.y1 - (k - g) / (1 - g) * e.up, fl = k < g, rx = fl ? 7 : 4, ry = fl ? 1.8 : 4.4, a = Math.min(1, dt / 0.05) * (1 - clamp((k - 0.88) / 0.12, 0, 1)); for (let y = -6; y <= 6; y++) for (let x = -9; x <= 9; x++) { const z = x + y * 0.5, d = (z / rx) ** 2 + (y / ry) ** 2; if (d > 1 || ((x + y) & 1 && d > 0.45) || hash2(x, y, Math.floor(dt * 20)) > a) continue; q.fillStyle = d < 0.3 ? '#a9bddb' : '#7f94b8'; q.fillRect(Math.round(X + x), Math.round(Y + y), 1, 1); } };
// Bolt's line: it hangs across the whole stage where its back went, and then it runs down in drops
FX_KINDS.reQkLine = (q, e, u, dt) => {
  const D = Math.sign(e.x1 - e.x0), N = Math.abs(e.x1 - e.x0), far = N * clamp(dt / e.run, 0, 1);
  for (let i = 0; i < far; i++) { const k = i / N, s = dt - k * e.run, X = Math.round(e.x0 + D * i), y = lerp(e.y0, e.y1, k) + 2.2 * Math.sin(i * 0.105) * Math.min(1, i / 30), h = s - 0.34 - 0.12 * A2FX.vn(i * 0.09, 2, 5), c = Math.floor(i / 7), ci = i - c * 7 - 3, drop = 0.1 + 0.2 * hash2(c, 1, 9);
    if (h < 0) { const w = s < 0.05 ? 5 : s < 0.13 ? 4 : 3, Y = Math.round(y); for (let j = 0; j < w; j++) { q.fillStyle = j === 0 ? '#dce8f8' : j === w - 1 ? '#40527a' : j === w - 2 ? '#8ba2c8' : '#ffffff'; q.fillRect(X, Y + j - (w > 3 ? 1 : 0), 1, 1); } if (hash2(i, 5, 2) > 0.9 && s < 0.2) { q.fillStyle = '#b8cbe6'; q.fillRect(X, Y - 2 - (i % 3), 1, 1); } continue; }
    // it gathers into beads and they fall
    const r = 2.6 - 1.2 * clamp(h / 0.5, 0, 1), z = Math.max(0, h - drop), Y = y + 1 + 210 * z * z, fy = e.fy + 2 * Math.sin(c); if (Y > fy) { const m = Y - fy; if (Math.abs(ci) < 3 && m < 26) { q.fillStyle = m < 9 ? '#dce8f8' : '#6b80a6'; q.fillRect(X, Math.round(fy), 1, 1); } continue; } if (Math.abs(ci) > r) continue; const b = Math.sqrt(Math.max(0, r * r - ci * ci)), tl = z > 0 ? 3 : h < 0.12 ? 2 : 0; for (let j = Math.round(Y - b - (ci === 0 ? tl : 0)); j <= Y + b; j++) { q.fillStyle = ci < 0 && j < Y ? '#ffffff' : j > Y + b - 1 ? '#40527a' : '#a8bddd'; q.fillRect(X, j, 1, 1); } }
};
const reQkGo = (x0, y0, x1, y1, t, run, o) => Fx.kind('reQkPath', Object.assign({ x: x0, y: y0, x0, y0, x1, y1, t0: t, run, life: 2.8, seed: 1 + (Math.round(t * 31) % 50), band: 14, floor: true }, o));
const reQkDust = (x, y, dir, t, R) => Fx.kind('gaSkirt', { x, y, R, dir, T: RE_G(), t0: t, life: 0.7, seed: 1 + (Math.round(t * 61) % 90) });
const reQkGrit = (x, y, dir, t, n, o) => Fx.kind('qsGrit', Object.assign({ x, y: y - 1, dir, n, floorY: y + 2, t0: t, life: 0.55, seed: 30 + (Math.round(t * 17) % 40) }, o));

{
  const A = ART.quickscale, P = QS_POSES, S = new Set(), set = (n, o) => { P[n] = qsP(o); S.add(n); };
  A.draw = (p, st, o = {}) => { reQkPaint(p); sprKeep(st, true, o.tint, '#c8d6ee'); }; A.tall = 22; A.hitY = 9; A.face = { x: -22, y: -13 };
  // basking: propped on its forelegs, chest off the hot ground
  const REST = { rise: -0.9, lean: 11, head: 3, tail: 5, curl: 0.5, flash: 0.12, yaw: 20, sb: 0.5 }; set('idle', REST); set('home', REST);
  set('dtSet', { crouch: 0.25, rise: 1, lean: -15, head: 12, tail: 3, tailUp: 6, flash: 0.55, yaw: 18, sb: -1, bx: -0.8 });
  set('dtOut', { ox: 62, oz: 20, run: 1, fold: 0.9, lean: -1, head: 0, flash: 1.25, yaw: 26, sb: 0.4 }); set('dtOutS', { ox: 66, oz: 21, crouch: 0.1, rise: 0.6, lean: 17, head: 12, tail: 34, tailUp: 1, flash: 0.9, yaw: 24, bx: -0.6 });
  set('dtFrz', { ox: 66, oz: 21, rise: -0.7, lean: 13, head: 6, hyaw: 30, tail: 6, curl: 0.8, flash: 0.2, yaw: 24, sb: 0.6 }); set('dtTurn', { ox: 65, oz: 20, crouch: 0.5, lean: -8, head: 4, tail: -44, curl: -0.4, flash: 1, yaw: 112, sb: -1.6 });
  set('dtBack', { ox: -8, oz: -3, run: 1, fold: 0.9, lean: -1, flash: 1.25, yaw: 190, sb: -0.4 }); set('dtBackS', { ox: -11, oz: -3, rise: 0.6, lean: 17, head: 12, tail: -34, tailUp: 1, flash: 0.8, yaw: 186, bx: -0.6 }); set('dtLook', { ox: -11, oz: -3, rise: -0.7, lean: 13, head: 6, hyaw: -150, tail: -10, curl: 0.6, flash: 0.25, yaw: 184 });
  set('lkRear', { rise: 1.2, lean: 9, head: 8, tail: 4, curl: 0.4, flash: 0.35, yaw: 22 }); const UP = { up: 1, bx: 0.4, tail: 4, tailUp: -1, flash: 0.6 }; set('lkL', Object.assign({ hyaw: -38, head: 4, yaw: 14 }, UP)); set('lkUp', Object.assign({ hyaw: 4, head: -4, yaw: 14, lean: 3 }, UP)); set('lkP', Object.assign({ hyaw: 40, head: -8, yaw: 14 }, UP)); set('lkTongue', Object.assign({ hyaw: 40, head: -8, yaw: 14, tongue: 1, jaw: 0.4 }, UP)); set('lkDown', { crouch: 0.4, lean: 2, head: 2, hyaw: 10, tail: 14, curl: 0.4, flash: 0.3, yaw: 18 });
  const FL = { crouch: 0.9, flat: 1, lean: -1, head: -4, tail: 30, curl: 1.3, yaw: 14 }; set('fzFlat', Object.assign({}, FL, { dull: 0.5, gr: 0.3, flash: 0.4 })); set('fzFlat2', Object.assign({}, FL, { dull: 1, gr: 1, flash: 0 })); set('fzTwitch', Object.assign({}, FL, { dull: 1, gr: 1, flash: 0, curl: 1.9, tailUp: 0.8 }));
  set('blUp', { crouch: 0.35, lean: -12, head: 12, rise: 0.6, tail: 10, tailUp: 3, flash: 0.5, yaw: 6, sb: -1.2, bx: -1 }); set('blScrab', { ox: -2, crouch: 0.4, lean: -9, head: 10, tail: -14, tailUp: 2, scr: 1, flash: 0.7, yaw: 4, sb: 0.8 }); set('blScrab2', { ox: 3, crouch: 0.35, lean: -6, head: 8, tail: 14, tailUp: 2, scr: 1, flash: 0.9, yaw: 2, sb: -0.8 });
  set('blUp2', { up: 1, ox: 0, lean: 2, head: 2, tail: 0, flash: 1.4, yaw: 4, bx: -0.8 }); set('blGo', { up: 1, ox: 44, oz: 6, lean: -12, run: 1, head: 4, flash: 1.4, yaw: 2, fold: 0.3 }); set('blGone', { up: 1, ox: 640, oz: 14, lean: -14, run: 1, head: 4, flash: 1.4, yaw: 0, fold: 0.3 });
  set('flHit', { rise: 2, lean: 14, head: 26, tail: 40, curl: 1, loose: 0.7, flash: 1.3, yaw: 40, sb: 2 }); set('flPop', { ox: -8, rise: 9, lean: 24, tumble: 110, head: 24, tail: 40, curl: 1.4, loose: 1, kick: 1.4, flash: 1, yaw: 30, sb: -2 }); set('flLand', { ox: -14, rise: -0.6, lean: 0, tumble: 180, head: -10, tail: 12, curl: 0.6, loose: 1, kick: 1.3, flash: 0.6, yaw: 18 }); set('flBounce', { ox: -16, rise: 1.4, lean: -6, tumble: 168, head: -6, tail: 26, curl: 1, loose: 1, kick: 1.2, flash: 0.5, yaw: 18, sb: 1 });
  const LIE = { ox: -17, rise: -0.7, tumble: 180, head: -12, tail: 10, curl: 0.8, loose: 1, yaw: 18, sb: 0.6 }; set('flLie', Object.assign({}, LIE, { kick: 0.6, flash: 0.3 })); set('flCurl', Object.assign({}, LIE, { curl: 1.6, sb: 1.4, dull: 1, flash: 0 })); set('down', P.flCurl);
  set('arOff', { ox: -330, run: 1, fold: 0.9, flash: 1.2, yaw: 0 }); set('arDash', { ox: -70, oz: -6, run: 1, fold: 0.9, flash: 1.2, yaw: 2 }); set('arStop', { ox: -66, oz: -6, rise: 0.6, lean: 17, head: 12, tail: -34, tailUp: 1, flash: 0.8, yaw: 8 }); set('arFlick', { ox: -66, oz: -6, rise: -0.7, lean: 13, head: 6, hyaw: 34, tail: -8, curl: 0.7, flash: 0.25, yaw: 10 }); set('arDash2', { ox: 3, oz: 1, run: 1, fold: 0.9, flash: 1.2, yaw: 10 }); set('arStop2', { rise: 0.6, lean: 17, head: 12, tail: 30, tailUp: 1, flash: 0.8, yaw: 18 });
  for (const n in P) if (P[n].reShut === undefined) P[n].reShut = 0; QS_BASE.reShut = 0; reCopies(P, S);
  // nothing here hits, so there's time to load a dart before it goes. How long each turn is stays
  MOVES.qsDart.lead = [[0.14, 'dtSet', 0.12, 'out'], [0.4, 'dtSet', 0], [0.54, 'dtOut', 0.14, 'lin'], [0.6, 'dtOutS', 0.06, 'out'], [0.68, 'dtFrz', 0.05, 'out'], [0.98, 'dtFrz', 0], [1.06, 'dtTurn', 0.08, 'in'], [1.22, 'dtBack', 0.15, 'lin'], [1.28, 'dtBackS', 0.06, 'out'], [1.36, 'dtLook', 0.05, 'out'], [1.58, 'dtLook', 0], [1.72, 'home', 0.12]];
  MOVES.qsLook.lead = [[0.14, 'lkRear', 0.12, 'out'], [0.24, 'lkRear', 0], [0.36, 'lkL', 0.12, 'out'], [0.64, 'lkL', 0], [0.68, 'lkUp', 0.04, 'out'], [0.92, 'lkUp', 0], [0.96, 'lkP', 0.04, 'out'], [1.1, 'lkP', 0], [1.14, 'lkTongue', 0.04], [1.22, 'lkP', 0.05], [1.36, 'lkP', 0], [1.46, 'lkDown', 0.1, 'in'], [1.7, 'home', 0.2]];
  MOVES.qsFreeze.lead = [[0.07, 'fzFlat', 0.07, 'in'], [0.34, 'fzFlat2', 0.27], [1.02, 'fzFlat2', 0], [1.08, 'fzTwitch', 0.05, 'out'], [1.18, 'fzFlat2', 0.08], [1.34, 'fzFlat2', 0], [1.5, 'home', 0.14, 'out']];
  MOVES.qsBolt.lead = [[0.12, 'blUp', 0.12, 'out'], [0.24, 'blUp', 0], [0.3, 'blScrab', 0.06], [0.48, 'blScrab2', 0.18], [0.66, 'blScrab', 0.18], [0.8, 'blUp2', 0.14, 'out'], [0.96, 'blUp2', 0], [1.08, 'blGo', 0.12, 'in'], [1.52, 'blGone', 0.44, 'lin'], [2.1, 'blGone', 0]];

  // still, for more than a second. Then one thing, sharp, and over in two pictures
  A.idle = (p, t, id, c) => {
    const q = Math.floor(t * 30) / 30 + id * 2.3, D = 1.35, n = Math.floor(q / D), s = q - n * D, f = clamp(s / 0.06, 0, 1), W = i => { const h = hash2(i, 3, 91); return h < 0.4 ? 0 : h < 0.58 ? 1 : h < 0.76 ? 2 : 3; }, look = i => { while (W(i) && i > n - 6) i--; return [(hash2(i, 4, 91) - 0.5) * 74, (hash2(i, 5, 91) - 0.35) * 16]; }, a = look(n - 1), b = look(n), w = W(n); p.q = q;
    p.hyaw += lerp(a[0], b[0], f); p.head += lerp(a[1], b[1], f); const pop = (x, l = 0.1) => LIFE.bump(x, 0, l);
    if (w === 1) { p.jaw = Math.max(p.jaw, 0.5 * Math.abs(Math.sin(s * 22)) * (s < 0.45 ? 1 : 0)); if (s < 0.3) p.tongue = Math.max(p.tongue, pop(s, 0.2)); } if (w === 2) p.curl += 1.1 * (pop(s, 0.14) + 0.8 * pop(s - 0.2, 0.14)); if (w === 3) { p.lf += pop(s, 0.16); p.lg += pop(s - 0.17, 0.16); } p.reShut = Math.max(p.reShut, ((q + 0.7) % 3.1) < 0.09 ? 1 : 0);
    if (c.aimed) { p.rise -= 0.4; p.lean -= 5; p.crouch = 0.35; p.flash = 0; p.hyaw *= 0.15; p.head = 2; p.tongue = 0; p.jaw = 0; p.lf = p.lg = 0; }
  };
  // struck: thrown round its own middle, the tail over it, and it lands facing the other way
  A.hurt = () => ({ rise: 2.2, lean: 16, head: 22, tail: 60, curl: 1.4, flash: 1.3, loose: 0.7, sb: 2.4 }); A.hitFx = (v, t, dir, k, c) => { v.reQkTurn = t; Fx.kind('qsShed', { x: c.x, y: c.y - 2, dir, n: Math.round(6 + 8 * k), floorY: v.y + 2, life: 1.1, t0: t, seed: 21 }); reQkGrit(v.x, v.y, dir, t + 0.12, 5); };
  { const st0 = A.state; A.state = function (v, p, t, a) { const own = a && a.actor === v.u, h = v.reQkTurn != null ? t - v.reQkTurn : 9; if (h < 0.95 && !own && !v.u.down) p.yaw += 150 * smooth(clamp(h / 0.14, 0, 1)) * (1 - smooth(clamp((h - 0.72) / 0.1, 0, 1))); const s = own && a.id === 'qsDart' ? t - a.t0 : 9; if (s > 0.16 && s < 0.4) p.bx += Math.sin(t * 120) * 0.16; if (own && a.id === 'qsFreeze' && t - a.t0 > 0.72 && t - a.t0 < 0.82) p.reShut = 1; return st0.apply(this, arguments); }; }

  // a blow it slips: gone from under it, and there's a thread of dust to where it is now
  qsDodge = function (V, u, t, dir) { const v = V.of(u); if (!v || u.down) return; const s = hash2(Math.floor(t * 10), u.id, 97) < 0.5 ? 1 : -1; v.qsDodge = { t0: t, dz: s * 13, dx: -dir * 9, yaw: s * 44 }; reQkGo(u.x + dir * 6, u.y, u.x - dir * 9, u.y + s * 13, t, 0.1, { dust: 7 }); reQkGrit(u.x, u.y, -dir, t, 5); Sfx.play('qsSkitter'); };

  A.actFx = function (V, a, t, due) {
    const T0 = a.t0, u = a.actor, v = V.of(u), at = (s, o = 0) => { const p = poseAt(actionKeys(a), P, 'idle', T0 + s); return { x: u.x - p.ox + o, y: u.y + p.oz }; }, on = (k, s, fn) => { if (due(k, T0 + s)) fn(T0 + s, s); }, snd = (n, T) => Sfx.play(n, Math.max(0, T - t)); if (!v) return;
    const dash = (k, s0, s1) => { on(k, s0, T => { const p = at(s0), q = at(s1), d = Math.sign(p.x - q.x) || 1; snd('qsSkitter', T); reQkGo(p.x, p.y, q.x, q.y, T, s1 - s0, {}); reQkGrit(p.x + d * 8, p.y, d, T, 9); reQkDust(p.x + d * 6, p.y, d, T, 13); }); on(k + 's', s1 + 0.02, T => { const q = at(s1), d = Math.sign(at(s0).x - q.x) || 1; snd('qsStop', T); reQkGrit(q.x - d * 9, q.y, -d, T, 6); }); };
    if (a.id === 'qsDart') { dash('o', 0.4, 0.54); on('fl', 0.68, T => snd('qsFlick', T)); dash('b', 1.07, 1.22); on('fk', 1.36, T => snd('qsFlick', T)); }
    if (a.id === 'qsLook') { const H = V.F.living('hero').slice().sort((p, q) => p.y - q.y); [[0.36, 0], [0.68, 1], [0.96, 2]].forEach(([s, i]) => on('l' + i, s, T => { snd('qsFlick', T); const h = H.length ? H[Math.min(i, H.length - 1)] : null; if (h && (i < H.length)) { Fx.kind('reQkShine', { x: u.x, y: u.y, x0: u.x - 22, y0: u.y + 3, x1: h.x + 3, y1: h.y + 2, up: 44, t0: T + 0.02, life: 0.44 }); V.lights.push({ x: h.x + 4, y: h.y - 26, r: 26, col: [206, 222, 255], a: 0.14, t0: T + 0.3, life: 0.2 }); } })); on('tg', 1.12, T => snd('qsTaste', T)); on('dn', 1.46, T => { reQkGrit(u.x - 12, u.y, -1, T, 4); snd('qsStop', T); }); }
    if (a.id === 'qsFreeze') { on('fz', 0.06, T => { snd('qsFlat', T); for (const d of [-1, 1]) { reQkDust(u.x + d * 14, u.y + 2, d, T, 13); reQkGrit(u.x + d * 12, u.y, d, T, 4, { life: 0.4 }); } }); on('tw', 1.06, T => snd('qsFlick', T)); on('up', 1.36, T => snd('qsSkitter', T)); }
    if (a.id === 'qsBolt') {
      on('u', 0.1, T => snd('qsFlare', T)); for (let i = 0; i < 6; i++) on('sc' + i, 0.27 + i * 0.075, (T, s) => { const p = at(s); reQkGrit(p.x + 12, p.y, 1, T, 9); if (i % 2 === 0) { snd('qsScrab', T); reQkDust(p.x + 14, p.y, 1, T, 15); } });
      on('st', 0.72, T => { snd('qsFlare', T); V.lights.push({ x: u.x, y: u.y - 16, r: 44, col: [210, 226, 255], a: 0.34, t0: T, life: 0.4 }); });
      on('go', 1.0, T => { v.qsGone = T + 0.1; snd('qsBolt', T); reQkDust(u.x + 8, u.y, 1, T, 22); reQkGrit(u.x + 8, u.y, 1, T, 14); const p0 = at(1.03), p1 = at(1.52), y0 = p0.y - 21, run = 0.49; reQkGo(p0.x, p0.y, -20, p1.y, T + 0.03, run * (p0.x + 20) / (p0.x - p1.x), { band: 0, dust: 8 }); Fx.kind('reQkLine', { x: 320, y: y0, x0: p0.x, y0, x1: -20, y1: p1.y - 21, fy: u.y + 12, t0: T + 0.03, run: run * (p0.x + 20) / (p0.x - p1.x), life: 1.45 });
        // every blade and buckle on that side takes the light as it goes by
        for (const h of V.F.living('hero')) { const s = T + 0.03 + run * (p0.x - h.x) / (p0.x - p1.x); V.lights.push({ x: h.x + 6, y: h.y - 20, r: 46, col: [214, 228, 255], a: 0.6, t0: s - 0.04, life: 0.26 }); Fx.kind('reQkShine', { x: h.x, y: h.y, x0: h.x + 16, y0: h.y + 1, x1: h.x + 2, y1: h.y - 4, up: 44, t0: s - 0.03, life: 0.3 }); } });
      on('away', 1.5, T => V.num(u, 168, u.y - 52, 'IT GOT AWAY!', 'word', T, { by: u }));
    }
  };
  // the picture is as wide as what it does
  A.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced') return null; const u = a.actor, s = t - a.t0, E = a.move.end, w = (p, q, i, o) => smooth(clamp((s - p) / i, 0, 1)) * (1 - smooth(clamp((s - q) / o, 0, 1))), to = (k, x, y, z) => ({ x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) });
    if (a.id === 'qsDart') return to(w(0, E - 0.3, 0.3, 0.3), u.x - 34, u.y - 22, 1.75); if (a.id === 'qsLook') return to(w(0, E - 0.3, 0.3, 0.3), u.x - 92, u.y - 34, 1.42); if (a.id === 'qsFreeze') return to(w(0, E - 0.3, 0.25, 0.3), u.x - 6, u.y - 22, 1.95);
    if (a.id === 'qsBolt') { c = to(w(0, 0.86, 0.3, 0.2), u.x - 14, u.y - 26, 1.85); return to(w(0.86, E, 0.24, 0.3), 320, u.y - 44, 1.02); } return c;
  };
  A.cineDark = (V, a, t) => { const s = t - a.t0; return a.id === 'qsFreeze' ? 0.3 * smooth(clamp(s / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.3) / 0.2, 0, 1))) : a.id === 'qsBolt' ? 0.4 * smooth(clamp((s - 0.66) / 0.2, 0, 1)) * (1 - smooth(clamp((s - 1.7) / 0.4, 0, 1))) : 0; };

  ARRIVE.quickscale.cues = [[0.0, (V, v, t) => { Sfx.play('qsSkitter'); reQkGo(v.u.x + 230, v.u.y - 6, v.u.x + 70, v.u.y - 6, t + 0.12, 0.24, {}); }], [0.4, (V, v, t) => { Sfx.play('qsStop'); reQkGrit(v.u.x + 58, v.u.y - 6, -1, t, 7); }], [0.74, () => Sfx.play('qsFlick')], [1.08, (V, v, t) => { Sfx.play('qsSkitter'); reQkGrit(v.u.x + 74, v.u.y - 6, 1, t, 9); reQkGo(v.u.x + 66, v.u.y - 6, v.u.x, v.u.y, t, 0.24, {}); }], [1.36, (V, v, t) => { Sfx.play('qsStop'); reQkGrit(v.u.x - 10, v.u.y, -1, t, 7); }]];
  FALL.quickscale.keys = [[0, 'flHit', 0.04, 'out'], [0.18, 'flPop', 0.16, 'out'], [0.38, 'flLand', 0.2, 'in'], [0.5, 'flBounce', 0.12, 'out'], [0.62, 'flLie', 0.12, 'in'], [0.95, 'flLie', 0], [1.55, 'flCurl', 0.6]];
  { const c0 = FALL.quickscale.cues; FALL.quickscale.cues = [[0, c0[0][1]], [0.38, (V, v, t) => { Sfx.play('qsThud'); reQkDust(v.x, v.u.y, 1, t, 17); reQkGrit(v.x, v.u.y, 1, t, 7); }], [c0[2][0], c0[2][1]]]; }
}
