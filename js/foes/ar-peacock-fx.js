'use strict';
// THE BLACK PEACOCK: its eyes, what comes out of them, and the glass (docs/plan/88-arena-salt-glass-last.md 5.5). Moves: ar-peacock-moves.js. Its body: ar-peacock.js. The fan and the big scenes: ar-peacock-up.js. The eye itself: pckEyeAt in js/fields-arena-glass.js. Loads after ar-peacock.js.
//
// An eye that's lit is always drawn the same way, on the tail, on a loose feather, in the fan or in the glass: it snaps open, turns to look at whoever it's for, keeps a thin dotted line on them, and in the last half second its slit narrows. pckEyeState says how far along it is.
//   pckEyeSpot(S, i, t)   where eye i of the attack is: { x, y, w, a } or null. The fan's come from ar-peacock-up.js (PCK_SPOT)
//   pckPlumePic(w, o)     one feather of its tail, standing up, any size. Celestia can use it later
// ---------------------------------------------------------------- pictures of the eye, kept
const PCK_PICS = new Map(), pckCssOf = c => 'rgb(' + (c & 255) + ',' + ((c >> 8) & 255) + ',' + ((c >> 16) & 255) + ')', PCK_BC = PCK_BLUE.map(pckCssOf);
function pckEyeDraw(q, x, y, w, a, o) {
  const W = Math.round(w * 2) / 2, A = Math.round(a / 0.16), sl = Math.round((o.slit ?? 0.6) * 7), op = Math.round((o.open ?? 1) * 5), dir = o.lx == null ? -1 : ((Math.round(Math.atan2(o.ly, o.lx) / (Math.PI / 4)) % 8) + 8) % 8, fl = Math.round((o.fl || 0) * 3), k = o.k || 'lit', id = k + '|' + W + '|' + A + '|' + sl + '|' + op + '|' + dir + '|' + fl + '|' + (o.dim || 0); let p = PCK_PICS.get(id); if (k === 'lit' && op <= 0) return;
  if (!p) { if (PCK_PICS.size > 900) PCK_PICS.clear(); const R = Math.ceil(W * 1.2) + 3, c = arPaint(2 * R + 1, 2 * R + 1, R, R); pckEyeAt(c.put, 0, 0, W, A * 0.16, { k, open: op / 5, slit: sl / 7, lx: dir < 0 ? 0 : Math.cos(dir * Math.PI / 4), ly: dir < 0 ? 0 : Math.sin(dir * Math.PI / 4), fl: fl / 3, dim: o.dim || 0, bare: true, seed: 5 }); p = { c: c.done(), R }; PCK_PICS.set(id, p); } q.drawImage(p.c, Math.round(x) - p.R, Math.round(y) - p.R);
}
// how far along it is, q its entry in M.Q. s the attack's clock
const pckSince = (S, Q) => { const z = S.s - Q.T, T = S.M.T; return z > -1e-6 && S.z > z && T.length && Q.T > T[T.length - 1] - 1e-6 ? S.z : z; };
function pckEyeState(S, Q, i, s = Q.T + pckSince(S, Q)) {
  if (s < Q.at) return null; const op = AR_EASE.over(clamp((s - Q.at) / 0.13, 0, 1)), z = s - Q.T, n = clamp((s - Q.T + 0.56) / 0.5, 0, 1); if (z > 0.42) return null; void S; void i;
  return { k: 'lit', open: clamp(op, 0, 1) * (z > 0.22 ? 1 - clamp((z - 0.22) / 0.18, 0, 1) : 1), slit: z > 0 ? 0.03 : lerp(0.8, 0.03, n * n * (3 - 2 * n)), fl: z > -0.05 && z < 0.09 ? 1 : n > 0.55 ? 0.34 : 0, near: n, z };
}
let PCK_SPOT = () => null;
function pckEyeSpot(S, i, t) {
  const M = S.M, Q = M && M.Q[i]; if (!Q) return null; if (typeof Q.e === 'string') return pckPlumeSpot(S, +Q.e[1]); if (M.up) return PCK_SPOT(S, Q, t); const E = PCK_SG.eyes && PCK_SG.eyes[Q.e]; return E ? { x: E.x, y: E.y, w: E.w * 1.16, a: E.a } : null;
}
const pckAimAt = (S, i) => { const M = S.M, g = M.Q[i].who; return g ? { x: g.x, y: g.y - 21, fy: g.y } : M.id === 'first' ? { x: 312, y: 296, fy: 298 } : { x: 236, y: 268, fy: 289 }; };
// one of them, looking
function pckEyeShow(q, S, i, t) { const Q = S.M.Q[i], st = pckEyeState(S, Q, i); if (!st) return; const E = pckEyeSpot(S, i, t); if (!E) return; { const L = S.a && S.a.blows, b = L && Q.who && L.find(b => b.def && b.def.pcI === i); if (b && b.grade && st.z > 0.05 && arBlock(b)) return; } const g = pckAimAt(S, i), d = Math.atan2(g.y - E.y, g.x - E.x) - E.a; st.lx = Math.cos(d); st.ly = Math.sin(d); pckEyeDraw(q, E.x, E.y, E.w * (1 + 0.16 * st.fl + (st.near < 0.02 && S.s - Q.at < 0.2 ? 0.22 * (1 - (S.s - Q.at) / 0.2) : 0)), E.a, st); }
PCK_OVER.push((q, S, v, t) => { if (S.M && S.M.Q && !S.M.up) S.M.Q.forEach((Q, i) => { if (typeof Q.e !== 'string') pckEyeShow(q, S, i, t); }); });
// the thin line it keeps on you: dashes that run toward you, harder the less time there is
function pckSight(q, x0, y0, x1, y1, k, t, seed = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, n = Math.floor((L - 8) / 1), ux = dx / L, uy = dy / L, off = (t * 46 + seed * 5) % 9, len = lerp(2, 5, k); for (let i = 9; i < n; i++) { if ((((i - off) % 9) + 9) % 9 > len) continue; q.fillStyle = PCK_BC[k > 0.6 ? 3 : 2]; q.fillRect(Math.round(x0 + ux * i), Math.round(y0 + uy * i), 1, 1); }
}
// THE BEAM. A dark line down the middle of it, like the slit it came out of, hard light to both sides of that, a dark band, and an edge that's made of long narrow almonds one behind the other. Never plain white
const PCK_BEAMS = {}; function pckBeamPic(h) {
  if (PCK_BEAMS[h]) return PCK_BEAMS[h]; const L = 660, c = arPaint(L, 2 * h + 1, 0, h), B = PCK_BLUE; for (let i = 0; i < L; i++) for (let j = -h; j <= h; j++) {
    const a = Math.abs(j) / h, u = (i % 44) / 44, al = Math.sin(Math.PI * u), e = 0.42 + 0.58 * Math.pow(al, 0.8); let v; if (a > e) { if (a > e + 0.22 && hash2(i >> 2, j, 41) > 0.3) continue; v = 1; } else { const r = a / e; if (r < 0.12) v = 0; else if (r < 0.27) v = 5; else if (r < 0.4) v = 4; else if (r < 0.52) v = 3; else if (r < 0.7) v = (i + Math.abs(j) * 2) % 9 < 2 ? 2 : 0; else if (r < 0.88) v = 3; else v = 2; } c.put(i, j, B[v]);
  } return (PCK_BEAMS[h] = c.done());
}
// (four points of light, long ones along it)
function pckFlare(q, x, y, r, a) { for (const [d, l, w] of [[0, 1.5, 2], [Math.PI, 0.9, 1], [Math.PI / 2, 1.1, 1], [-Math.PI / 2, 1.1, 1]]) { const c = Math.cos(a + d), s = Math.sin(a + d), n = Math.round(r * l); for (let i = 0; i < n; i++) { q.fillStyle = PCK_BC[i < n * 0.45 ? 5 : i < n * 0.75 ? 4 : 3]; q.fillRect(Math.round(x + c * i), Math.round(y + s * i), i < n * 0.4 ? w : 1, i < n * 0.4 ? w : 1); } } }
// z: seconds since it went off. h how wide
function pckBeam(q, x0, y0, x1, y1, z, h, o = {}) {
  if (z < -0.05 || z > 0.42) return; const g = z < 0 ? smooth(clamp((z + 0.05) / 0.046, 0, 1)) : z < 0.17 ? 1 : 1 - smooth(clamp((z - 0.17) / 0.25, 0, 1)), H = Math.max(1, Math.round(h * g)), L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), p = pckBeamPic(H), run = Math.floor(clamp(z, 0, 1) * 760) % 44, n = Math.min(616 - run, L * (z < 0 ? clamp((z + 0.05) / 0.046, 0, 1) : 1)); if (n <= 0) return;
  q.save(); q.translate(Math.round(x0), Math.round(y0)); q.rotate(a); q.imageSmoothingEnabled = false; q.drawImage(p, 44 - (run % 44), 0, n, 2 * H + 1, 0, -H, n, 2 * H + 1); if (z > 0.17) { q.fillStyle = PCK_BC[0]; q.fillRect(0, 0, n, 1); } q.restore(); if (z > -0.01 && z < 0.2) pckFlare(q, x0, y0, h * (z < 0.1 ? 2.3 : 1.5), a); void o;
}
// ---------------------------------------------------------------- one feather, standing
const PCK_PLS = new Map(); function pckPlumePic(w, o = {}) {
  const H = o.h || w * 6.2, id = w + '|' + H + '|' + (o.k || 'shut') + '|' + (o.seed || 0); let p = PCK_PLS.get(id); if (p) return p; const m = Math.ceil(w * 2.4), T = Math.ceil(w * 2.2), c = arPaint(2 * m + 1, Math.ceil(H) + T + 4, m, Math.ceil(H) + T), R = PCK_STEEL, sd = (o.seed || 0) + 9, dead = o.k === 'dead', dk = dead ? -1.2 : 0;
  for (let i = 0; i <= H * 1.5; i++) { const f = i / (H * 1.5), y = -H * f, x = 1.6 * Math.sin(f * 3) * (o.bow ?? 1), X = Math.round(x), Y = Math.round(y); c.put(X, Y, arPick(R, 5.4 + (Math.floor(-y / 2.2) % 3 ? 0 : 1.6) + dk, X, Y)); c.put(X + 1, Y, R[1]); if (f < 0.6 && w > 7) c.put(X - 1, Y, R[2]); }
  const n = Math.round(clamp(H / 4.6, 5, 26)); for (let i = n; i >= 1; i--) for (const q of [1, -1]) { const h = hash2(i, q + 3, sd); if (h < 0.1) continue; const y0 = -H + w * 0.6 + i * (H * 0.66 / n), ln = w * (1.75 - 0.95 * i / n + 0.55 * h), dir = -Math.PI / 2 + q * (0.62 + 0.3 * h); let x = 0, y = y0, g = dir; for (let z = 0; z < ln; z++) { x += Math.cos(g); y += Math.sin(g); g -= q * 0.03; const f = z / ln, X = Math.round(x), Y = Math.round(y); c.put(X, Y, arPick(R, 1.5 + (q < 0 ? 1.2 : 0.3) + (f > 0.68 ? 2.2 : 0) + dk, X, Y)); if (f < 0.72) c.put(X, Y + 1, R[0]); } }
  { const r0 = w * 0.7, N = 13; for (let rw = 1; rw >= 0; rw--) for (let i = 0; i < N; i++) { const h = hash2(i, rw, sd), a = 2 * Math.PI * (i + 0.5 * rw) / N, ln = w * (rw ? 0.62 + 0.5 * h : 0.5) * (Math.sin(a) < 0 ? 1.25 : 0.8), cx = Math.cos(a), cy = Math.sin(a), L = Math.ceil(ln), l = clamp(-0.55 * cx - 0.75 * cy, -1, 1); for (let z = 0; z <= L * 1.6; z++) { const f = z / (L * 1.6), hw = w * 0.2 * (1 - f * f); for (let e = -hw; e <= hw; e += 0.7) { const X = Math.round(cx * (r0 + ln * f) - cy * e), Y = Math.round(-H + (cy * (r0 + ln * f) + cx * e) * 0.86); c.put(X, Y, arPick(R, (f > 0.72 ? 4.2 + 2.2 * l : 1.3 + l) + (Math.abs(e) > hw - 0.7 ? -0.7 : 0) + dk, X, Y)); } } } }
  pckEyeAt(c.put, 0, -H, w, 0, { k: dead ? 'dead' : 'shut', seed: sd, bare: true }); p = { c: c.done(), ox: -m, oy: -(Math.ceil(H) + T), H, w }; PCK_PLS.set(id, p); return p;
}
function pckPlumeDraw(q, p, x, y, a = 0, sy = 1) { q.save(); q.translate(Math.round(x), Math.round(y)); if (a) q.rotate(a); if (sy !== 1) q.scale(1, sy); q.imageSmoothingEnabled = false; q.drawImage(p.c, p.ox, p.oy); q.restore(); }
// the two it throws: out of the shaking tail, over in an arc, and into the glass
const PCK_PF = { at: [0.44, 0.5], land: [0.84, 0.92], to: [[356, 258], [336, 322]], h: 60, w: 9.5 };
const pckPlumeAt = (S, i, s = S.s) => { const D = PCK_PF, [X, Y] = D.to[i], L = S.M.T[S.M.T.length - 1], u = clamp((s - D.at[i]) / (D.land[i] - D.at[i]), 0, 1), e = PCK_SG.eyes && PCK_SG.eyes[(S.M.from || [])[i] ?? 11] || { x: 560, y: 300 }; if (s < D.at[i]) return null; if (u < 1) return { x: lerp(e.x, X, u), y: lerp(e.y, Y, u) - 92 * 4 * u * (1 - u) * 0.6, a: lerp(-1.4, -6.18, smooth(u)), y0: Y, fly: true }; const z = s - D.land[i], T = S.M.Q[i].T, b = S.a && S.a.blows[i], cl = b && b.grade && s > T && arBlock(b), d = s - (cl ? T + 0.12 : L + 0.35); return { x: X, y: Y, a: (i ? 0.1 : -0.08) + 0.14 * Math.exp(-z * 9) * Math.sin(z * 46) + (d > 0 ? (i ? 1 : -1) * Math.min(1.45, 5 * d * d) : 0), y0: Y, dead: cl && s > T + 0.05, k: d > 0.9 ? clamp(1 - (d - 0.9) / 0.35, 0, 1) : 1 }; };
const pckPlumeSpot = (S, i) => { const p = pckPlumeAt(S, i), D = PCK_PF; return p ? { x: p.x + Math.sin(p.a) * D.h, y: p.y - Math.cos(p.a) * D.h, w: D.w * 1.1, a: clamp(p.a, -0.5, 0.5) } : null; };
// ---------------------------------------------------------------- the glass: where the lamp under it is shining, what's been burned and broken into it
// The lamp goes round once in PCK_TURN seconds. It's under the floor and lies a little to the right of the middle
const PCK_TURN = 7.4, pckLampA = t => (t / PCK_TURN * 2 * Math.PI + 2.4) % (2 * Math.PI), pckLampP = (a, R) => { const Z = Math.max(0.34, 1 + R * Math.sin(a) / 240); return [320 + (26 + R * Math.cos(a)) / Z, 198 + 64 / Z]; };
const pckLampOf = (x, y) => { const Z = 64 / Math.max(1, y - 198), X = (x - 320) * Z - 26; return Math.atan2((Z - 1) * 240, X); };
// how much of it gets to somebody standing at (x, y)
const pckLampOn = () => { const v = pckV(), S = v && v.pkS; return !v || !S ? 1 : S.lampK ?? (v.u.pckUp ? 0 : 1); }, pckLampK = (x, y, t) => { const k = pckLampOn(); if (k <= 0) return 0; let d = (pckLampA(t) - pckLampOf(x, y)) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return k * clamp(1.25 - Math.abs(d) / 0.3, 0, 1); };
let PCK_SCAR = null; const PCK_GL = { L: [], bits: [] };
function pckScar() { if (!PCK_SCAR) { const c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 8 - PCKF.hz; PCK_SCAR = { c, g: c.getContext('2d'), any: false }; } return PCK_SCAR; }
const pckScarDot = (g, x, y, col, w = 1) => { g.fillStyle = col; g.fillRect(Math.round(x) + 8, Math.round(y) - PCKF.hz, w, 1); };
// a line that's been melted into it: from (x0, y0) to (x1, y1) on the floor
function pckMelt(x0, y0, x1, y1, w, sd) {
  const S = pckScar(), L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L * 1.3); S.any = true; for (let i = 0; i <= n; i++) { const f = i / n, x = lerp(x0, x1, f) + 1.4 * Math.sin(f * 9 + sd), y = lerp(y0, y1, f), k = Math.sin(Math.PI * clamp(f * 1.06, 0, 1)), h = w * (0.35 + 0.65 * k) * (0.8 + 0.4 * hash2(i >> 2, 1, sd)) * clamp((y - 190) / 110, 0.3, 1.1); for (let j = -Math.ceil(h * 0.5); j <= h * 0.5; j++) { const a = Math.abs(j) / (h * 0.5 + 0.01), v = a > 0.72 ? '#2c4a5e' : a > 0.4 ? '#5f8ca2' : '#a9c9d2'; if (a > 0.72 && hash2(i, j, sd) > 0.72) continue; pckScarDot(S.g, x, y + j, v, 1); } if (hash2(i, 5, sd) > 0.965) pckCrackTo(S.g, x, y, (hash2(i, 6, sd) - 0.5) * 6, 7 + 12 * hash2(i, 7, sd), sd + i); }
}
function pckCrackTo(g, x, y, a, l, sd) { for (let i = 0; i < l; i++) { if (i % 6 === 5) a += (hash2(i, 1, sd) - 0.5) * 1.1; x += Math.cos(a); y += Math.sin(a) * 0.45; pckScarDot(g, x, y, i < l * 0.4 ? '#cfe2e6' : i < l * 0.75 ? '#7fa6b8' : '#3f6478'); pckScarDot(g, x, y + 1, '#0a1822'); } }
// broken where something came down on it
function pckStar(x, y, r, sd) { const S = pckScar(), n = 6 + Math.floor(3 * hash2(1, 1, sd)); S.any = true; for (let i = 0; i < n; i++) pckCrackTo(S.g, x, y, 2 * Math.PI * (i + 0.6 * hash2(i, 2, sd)) / n, r * (0.6 + 0.8 * hash2(i, 3, sd)), sd * 5 + i); for (let i = 0; i < r; i++) { const a = 6.283 * hash2(i, 4, sd), d = r * 0.42 * hash2(i, 5, sd); pckScarDot(S.g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.42, hash2(i, 6, sd) > 0.6 ? '#e4f0f0' : '#7fa6b8'); } }
const pckGlassOn = () => { const v = pckV(); return !(v && v.u.pckSea); };
// people, upside down in it
function pckTwins(q, a = 0.2) { for (const w of View.vis || []) { const s = w.st; if (!s || !s.c || !s.w || pckIs(w.u) || !(w.alpha > 0)) continue; const x = Math.round(w.x), y = Math.round(w.u.side === 'foe' ? w.y : w.y), up = Math.round(-(w.lift || 0)); q.save(); q.translate(x, y); q.scale(w.flip ? -1 : 1, -1); q.globalAlpha = a * w.alpha; q.imageSmoothingEnabled = false; q.drawImage(s.c, Math.round(s.ox), Math.round(s.oy) - up); q.restore(); } }
const PCK_UNDERS = [];          // f(q, S, v, t): more that's in the floor (the fan's other half)
function pckFloor(q, t) {
  const P = FIELDS.arglass.parts, v = pckV(), k = pckLampOn(); if (!P) return; if (k > 0.02) { const a = pckLampA(t), F = P.lit; q.save(); q.globalAlpha = k; q.imageSmoothingEnabled = false; for (const [w, i, al] of [[0.4, 0, 0.45], [0.27, 0, 0.8], [0.13, 1, 0.8]]) { q.globalAlpha = k * al; const p = pckLampP(a - w, 900), r = pckLampP(a + w, 900), m = pckLampP(a, 900); q.save(); q.beginPath(); q.moveTo(PCKF.lamp[0], PCKF.lamp[1]); q.lineTo(...p); q.lineTo(...m); q.lineTo(...r); q.closePath(); q.clip(); q.drawImage(F[i], -8, PCKF.hz); q.restore(); } q.save(); q.beginPath(); q.rect(PCKF.lamp[0] - 11, PCKF.lamp[1] - 11, 22, 19); q.clip(); q.drawImage(F[1], -8, PCKF.hz); q.restore(); q.restore(); }
  if (v && v.pkS) for (const f of PCK_UNDERS) f(q, v.pkS, v, t); if (PCK_SCAR && PCK_SCAR.any && pckGlassOn()) q.drawImage(PCK_SCAR.c, -8, PCKF.hz); if (pckGlassOn()) pckTwins(q, 0.2);
}
if (typeof FIELD_ANIM !== 'undefined') FIELD_ANIM.arglass = {
  back(q, w) { const F = View.F, t = F ? F.t : w, v = pckV(); if (v) pckNow(v, t); pckFloor(q, t); if (typeof pckSky === 'function' && v) pckSky(q, v, pckNow(v, t), t); },
  // it lights whoever it goes under, from below
  tick() { const F = View.F; if (!F || pckLampOn() < 0.5) return; for (const w of View.vis || []) { if (pckIs(w.u) || !(w.alpha > 0)) continue; const k = pckLampK(w.x, w.y, F.t); if (k > 0.3 && !(w.pkLm > F.t - 2)) { w.pkLm = F.t; View.lights.push({ x: w.x, y: w.y - 4, r: 46, col: [176, 226, 150], a: 0.42, t0: F.t, life: 0.85 }); } } },
};
if (typeof AR_BARE !== 'undefined') AR_BARE.add('arglass'); if (typeof a6Need === 'function') a6Need('arPeacock', ['arglass']);
PCK_MORE.push((S, v, t) => { S.lamp = pckLampK(S.P.x, S.P.y, t) * clamp(1 - S.P.z / 90, 0, 1); });
// ---------------------------------------------------------------- one layer for each hit of an attack, right behind whoever it's for: the line, the beam, the feather
const PCK_LINES = {};          // id -> f(q, S, v, t, i, st, E, g): anything of its own
function pckLayer(q, v, S, t, i) {
  const M = S.M, Q = M && M.Q && M.Q[i]; if (!Q) return; const st = pckEyeState(S, Q, i), g = pckAimAt(S, i), E = pckEyeSpot(S, i, t); if (st && E && st.z < 0 && !Q.m && (Q.who || M.id === 'first')) pckSight(q, E.x, E.y, g.x, g.y, st.near, t, i); if (PCK_LINES[M.id]) PCK_LINES[M.id](q, S, v, t, i, st, E, g);
}
// a beam that goes through you and on into the glass
const pckThroughYou = (E, g, more = 26) => { const a = Math.atan2(g.y - E.y, g.x - E.x); return { x: g.x + Math.cos(a) * more, y: g.y + Math.sin(a) * more }; };
const PCK_CUT = 366, pckLineBeam = h => (q, S, v, t, i, st, E, g) => { const z = pckSince(S, S.M.Q[i]); if (!E || z < -0.05 || z > 0.42) return; const p = pckThroughYou(E, g), cut = S.M.up && E.x > PCK_CUT; if (cut) { q.save(); q.beginPath(); q.rect(-20, -20, PCK_CUT + 20, 420); q.clip(); } pckBeam(q, E.x, E.y, p.x, p.y, z, h); if (cut) q.restore(); };
Object.assign(PCK_LINES, { stare: pckLineBeam(5), plume: pckLineBeam(6) });
if (typeof View !== 'undefined' && typeof sfkProp === 'function') {
  const rs1 = View.reset; View.reset = function () {
    const r = rs1.apply(this, arguments), u = this.F && pckOf(this.F); if (!u) return r; const v = this.of(u); PCK_GL.L = []; PCK_GL.bits = []; if (PCK_SCAR) { PCK_SCAR.g.clearRect(0, 0, 999, 999); PCK_SCAR.any = false; }
    for (let i = 0; i < 8; i++) sfkProp(v, '!pckQ' + i, () => { const S = v.pkS, Q = S && S.M && S.M.Q && S.M.Q[i], g = Q && Q.who; return g ? g.y - 1.2 : 286; }, (q, t) => { const S = pckNow(v, t); if (S.M && S.M.Q) pckLayer(q, v, S, t, i); });
    // the two feathers stand where they stand, in front of or behind anybody
    for (let i = 0; i < 2; i++) sfkProp(v, '!pckP' + i, () => PCK_PF.to[i][1], (q, t) => { const S = pckNow(v, t); if (!S.M || S.M.id !== 'plume') return; const p = pckPlumeAt(S, i); if (!p || p.k <= 0) return; const pic = pckPlumePic(PCK_PF.w, { h: PCK_PF.h, k: p.dead ? 'dead' : 'shut', seed: i }); q.save(); q.globalAlpha *= 0.22 * (p.k ?? 1); if (!p.fly) pckPlumeDraw(q, pic, p.x, p.y + 1, -p.a, -1); q.restore(); q.save(); q.globalAlpha *= p.k ?? 1; pckPlumeDraw(q, pic, p.x, p.y, p.a); q.restore(); if (!p.dead) pckEyeShow(q, S, i, t); });
    // what has come off it lies around
    sfkProp(v, '!pckF', () => 276, (q, t) => { for (const b of PCK_GL.bits) pckBit(q, b, t, v); }); return r;
  };

}
// a dead feather that falls off it and stays there: { x, y, h (how high it starts), a (how it lies), t0, w, seed }
const PCK_FTP = new Map(); function pckBitPic(w, L, a, sq, sd) {          // (painted as it lies, so nothing about it goes to crumbs: a bare quill, a vane torn along both sides, and an eye that's out)
  const A = Math.round(a / 0.14), Q = Math.round(sq * 4), id = [w, L, A, Q, sd].join(); let p = PCK_FTP.get(id); if (p) return p; if (PCK_FTP.size > 260) PCK_FTP.clear(); const R = Math.ceil(L * 0.62) + 3, c = arPaint(2 * R + 1, 2 * R + 1, R, R), ca = Math.cos(A * 0.14), sa = Math.sin(A * 0.14), k = Q / 4, S = PCK_STEEL, G = PCK_GRAY;
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const y = j / k, X = i * ca + y * sa, Y = y * ca - i * sa, f = 0.5 - Y / L, x = X - 2.2 * Math.sin(f * 2.6) + 1.4; if (f < 0 || f > 1) continue; const s = x < 0 ? -1 : 1, d = Math.abs(x), g = f * 13 - d * 0.19, n = Math.floor(g), h = hash2(n, s + 2, sd + 40), hw = f < 0.2 ? 0 : w * Math.sin(Math.PI * clamp((f - 0.14) / 0.9, 0, 1) ** 0.72) * (h < 0.16 ? 0.35 : 0.74 + 0.36 * h) * (1 - 0.3 * (g - n)), by = bayer(i & 7, j & 7);
    const ex = x / (w * 0.6), ey = (f - 0.74) * L / (w * 0.42), er = Math.abs(ex) ** 1.5 + Math.abs(ey) ** 1.5; if (er < 1) { c.put(i, j, er > 0.52 ? G[4] : Math.abs(ey + 0.25 * ex) < 0.26 ? G[0] : G[2]); continue; }
    if (d < 0.5 * Math.max(Math.abs(ca), Math.abs(sa) / k) + 0.16) { c.put(i, j, PCK_COPPER[f < 0.2 ? 7 : 6]); continue; } if (d > hw) continue; const lit = (-(s * ca) * 0.6 - (s * sa) * k * 0.8), edge = d > hw - 1.25; c.put(i, j, (er < 1.9 ? PCK_COPPER : h > 0.8 ? S : PCK_GREEN)[clamp(Math.floor(4.2 + 1.2 * lit + (edge ? 1.8 + lit : 0) - (g - n > 0.76 ? 2.2 : 0) + by * 0.6), 0, 8)]);
  }
  p = { c: c.done(), R }; PCK_FTP.set(id, p); return p;
}
function pckBit(q, b, t, v) { const z = t - b.t0; if (z < 0 || (v.u.pckUp && b.half)) return; const T = 0.34 + 0.12 * hash2(b.seed, 1, 3), u = clamp(z / T, 0, 1), y = b.y - b.h * (1 - u * u), a = lerp(b.a0, b.a, smooth(u)), p = pckBitPic(b.w, b.L, a, lerp(1, 0.5, u), b.seed % 5); q.drawImage(p.c, Math.round(b.x + (b.dx || 0) * u) - p.R, Math.round(y) - p.R); }
function pckShed(v, t, n, o = {}) { for (let i = 0; i < n; i++) { const h = k => hash2(i, k, 90 + (o.seed || 0)), E = PCK_SG.eyes && PCK_SG.eyes[Math.floor(h(1) * PCK_TRAIN)] || { x: 540, y: 300 }; PCK_GL.bits.push({ x: (o.x ?? E.x) + (o.wx || 24) * (h(2) - 0.5), y: Math.min(326, (o.y ?? E.y + 6) + (o.wy || 26) * (h(3) - 0.3)), h: (o.h ?? 26) * (0.7 + 0.8 * h(4)), dx: 30 * (h(5) - 0.5), a0: 1.3 + h(6), a: 1.57 + (h(7) - 0.5) * 1.5 + (h(8) > 0.5 ? 3.14 : 0), t0: t + 0.3 * h(9) * (o.slow ?? 1), w: o.w || 6, L: o.L || 38, seed: i + 7 * (o.seed || 0), half: !v.u.pckUp }); } }
