'use strict';
// THE ONE WHO FELL, again (area 3 act 3, an elite): plan 90. Its rules, moves and times are in onefell-moves.js and its body in onefell.js.
// It's Ash, so it goes on moving the way he moves. What's its own is the fire: Ash's goes out from the sword, this one's comes BACK. It's there in the air behind whoever was hit,
// all of it at once, and then it's drawn along the cut into the blade and it's gone, like a film run the wrong way.
//
//   reOfFire   one torn band of it. { P: four points of a curve, from its far end to the blade, V: the view (then the near end keeps to the blade), W: half its width, shape: 'cut' | 'horn' (wide at the far end) | 'stand' (upright on the floor, P is the floor line) | 'bar',
//              rag: how torn the far end is, wave, R: the warm thread's tones, T, hold, life } or, for what travels: { run: [[time, how far along]...], win: how long a piece of the way it covers }
const REOF = { b: ['#080a22', '#10173f', '#1c3172', '#3d68b6', '#a4ccf2'], r: ['#6a1014', '#b8281c', '#f05c24', '#ffb458'], w: ['#1a060c', '#4c0e14', '#9c2612', '#ec6420', '#ffba5c'], h: ['#0a0a14', '#16162a', '#26263e', '#3a3a56', '#565674', '#7a7a98'].map(PK) };
const reOfBez = (P, s) => { const m = 1 - s, a = m * m * m, b = 3 * m * m * s, c = 3 * m * s * s, d = s * s * s; return [P[0][0] * a + P[1][0] * b + P[2][0] * c + P[3][0] * d, P[0][1] * a + P[1][1] * b + P[2][1] * c + P[3][1] * d]; };
const reOfLen = P => { let L = 0, p = P[0]; for (let i = 1; i <= 12; i++) { const n = reOfBez(P, i / 12); L += Math.hypot(n[0] - p[0], n[1] - p[1]); p = n; } return Math.max(8, L); };
const reOfBand = EnPaint.wrap((q, e, u, dt, t) => {
  const P = e.now, a = e.a, b = e.b, L = e.L, T = e.T || REOF.b, R = e.R || REOF.r, sd = (e.seed || 1) + 60, W0 = e.W || 12, stand = e.shape === 'stand', horn = e.shape === 'horn', bar = e.shape === 'bar', rag = e.rag == null ? 0.34 : e.rag, sp = e.sp || 150, tl = e.tooth || 19, N = Math.max(3, Math.ceil(L * (b - a) * 1.35)), out = clamp((u - 0.9) / 0.1, 0, 1), lim = e.fy == null ? 1e9 : e.fy;
  for (let i = 0; i <= N; i++) {
    const z = i / N, s = a + (b - a) * z, [x0, y0] = reOfBez(P, s), [x1, y1] = reOfBez(P, Math.min(1, s + 0.02)), [x2, y2] = reOfBez(P, Math.max(0, s - 0.02)), d = Math.hypot(x1 - x2, y1 - y2) || 1; let nx = -(y1 - y2) / d, ny = (x1 - x2) / d; if (stand) { nx = 0; ny = -1; } else if (ny > 0.05 || (Math.abs(ny) <= 0.05 && nx * (e.side || 1) < 0)) { nx = -nx; ny = -ny; }
    const p = s * L - sp * dt, wv = (e.wave == null ? 4 : e.wave) * (1 - z) * Math.sin(s * L * 0.045 + dt * 13 + sd) * (0.35 + a * 1.6), t1 = ((p / tl + 0.5 * A2FX.vn(p * 0.05, 2, sd)) % 1 + 1) % 1, t2 = ((p / tl * 0.83 + 0.4 + 0.5 * A2FX.vn(p * 0.05, 7, sd)) % 1 + 1) % 1;
    const w = W0 * (horn ? Math.pow(1 - z, 0.72) * 0.96 + 0.1 : bar ? 0.94 - 0.24 * z : stand ? (e.high ? e.high(x0) : 1) * Math.pow(Math.sin(Math.PI * clamp(0.1 + 0.86 * z, 0, 1)), 0.6) : Math.pow(Math.sin(Math.PI * clamp(0.16 + 0.8 * z, 0, 1)), 0.75) * (1.12 - 0.42 * z)) * (1 - 0.35 * a), jag = e.jag || (bar ? 0.16 : stand ? 0.74 : 0.42), t3 = stand ? ((p / tl * 2.3 + 0.7 * A2FX.vn(p * 0.09, 13, sd)) % 1 + 1) % 1 : 0, up = Math.max(0.6, w * (1 - jag + (stand ? jag * (1.3 * Math.pow(1 - Math.abs(2 * t1 - 1), 1.35) * (0.5 + 0.85 * hash2(Math.floor(p / tl + 0.5 * A2FX.vn(p * 0.05, 2, sd)), 23, sd)) + 0.62 * Math.pow(1 - Math.abs(2 * t3 - 1), 1.25)) : jag * 1.5 * t1))), dn = stand ? 4.5 * t2 * t2 * (0.4 + A2FX.vn(p * 0.16, 5, sd)) : Math.max(0.6, w * (1 - jag + jag * 1.4 * t2)), th = (Math.sin(p * 0.05 + sd) * 0.55 + 0.12) * w + (stand ? w * 0.3 : 0), warm = !e.cold && A2FX.vn(p * 0.045, 11, sd) > 0.42, th2 = th - w * (0.5 + 0.3 * Math.sin(p * 0.09)), warm2 = !e.cold && w > 6 && A2FX.vn(p * 0.05, 17, sd) > 0.6;
    for (let v = -Math.ceil(dn); v <= up; v++) {
      const f = v > 0 ? v / up : -v / dn, lane = A2FX.vn(v * 0.33 + 40, 3, sd), from = z - lane * rag; if (from < 0) continue; const lean = stand && v > 0 ? -(x1 - x2) / d * v * 0.42 + Math.sin(v * 0.17 + p * 0.05 + dt * 9) * Math.min(4.5, v * 0.16) : 0, X = Math.round(x0 + nx * (v + wv) + lean), Y = Math.round(y0 + ny * (v + wv)); if (Y > lim || (out > 0 && hash2(X, Y, sd) < out)) continue;
      const n = A2FX.vn(p * 0.036, v * (horn ? 0.34 : 0.4) + 20 + Math.sin(p * 0.05) * 1.2, sd + 4), n2 = A2FX.vn(p * 0.2, v * 0.5 + 20, sd + 9), hole = (stand ? n2 > 0.8 && v > up * 0.5 : z < 0.42 && !bar && n2 > 0.72 + z * 0.6) && f < 0.8; if (hole) continue;
      const mouth = horn && e.mouth && z < 0.2 && f < 0.72, edge = v > 0 ? up - v < 1.1 : dn + v < 1, l = edge ? (v > 0 ? 4 : 3) : from < 0.022 ? 3 : v > 0 && up - v < 2.3 && w > 4 ? 3 : warm && Math.abs(v - th) < (w > 9 ? 1.1 : 0.8) || warm2 && Math.abs(v - th2) < 0.6 ? -1 : mouth ? 0 : n > 0.6 ? 2 : n > 0.34 ? 1 : 0;
      const two = e.T2 && v - (e.cut || 0) * w - w * 0.3 * Math.sin(p * 0.07 + sd), seam = e.T2 && Math.abs(two) < 0.8 && !edge; fxPx(q, X, Y, l < 0 ? R[z > 0.78 ? 3 : z > 0.4 ? 2 : z > 0.16 ? 1 : 0] : (e.T2 && two > 0 ? e.T2 : T)[seam ? 0 : l]);
    }
  }
});
FX_KINDS.reOfFire = (q, e, u, dt, t) => {
  if (dt < 0) return; const P = e.now || (e.now = e.P.map(p => p.slice())), life = e.life || 0.5;
  for (let i = 0; i < 4; i++) P[i] = e.P[i].slice();
  if (e.run) {          // it travels: it's as long as a piece of the way, and what gets to the end of it is gone
    const K = e.run; let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [ta, sa] = K[i - 1], [tb, sb] = K[i], h = lerp(sa, sb, clamp((t - ta) / Math.max(0.01, tb - ta), 0, 1)), tail = t > K[K.length - 1][0] ? 1 - e.win * (1 - clamp((t - K[K.length - 1][0]) / (e.end || 0.26), 0, 1)) : h - e.win; e.b = Math.min(1, h); e.a = Math.max(0, tail); if (e.near) P[3] = e.near(); e.L = reOfLen(P); if (e.b - e.a < 0.012) return;
  } else {
    const h = e.hold == null ? 0.09 : e.hold, k = clamp((dt - h) / (life - h - 0.02), 0, 1); e.a = Math.pow(k, 1.5) * 0.985; e.b = 1; const c = e.V && e.V.oflTip;
    if (c && !e.pin) { const m = e.near0 || (e.near0 = { x: c.x, y: c.y }), g = 1 - Math.exp(-dt * 9), dx = clamp(c.x - P[3][0], -80, 80), dy = clamp(c.y - P[3][1], -80, 80); P[3][0] += dx * g; P[3][1] += dy * g; P[2][0] += dx * g * 0.45; P[2][1] += dy * g * 0.45; }
    if (e.drop) { P[0][1] += e.drop * k * k; P[1][1] += e.drop * 0.6 * k * k; } if (e.fy != null) for (const p of P) p[1] = Math.min(p[1], e.fy); e.L = reOfLen(P); if (k >= 1) return;
  }
  const [ax, ay] = reOfBez(P, (e.a + e.b) / 2); e.x = Math.round(ax); e.y = Math.round(ay); reOfBand(q, e, u, dt, t);
};
// the embers he has dropped, all of them at once: a dense flock on its way home, each one a scrap that burns at the front and is dark behind, closest together in the middle
// { P, run, win, W: half as wide as the flock, n, end, near }
FX_KINDS.reOfFlock = EnPaint.wrap((q, e, u, dt, t) => {
  const K = e.run, P = e.now || (e.now = e.P), sd = (e.seed || 1) + 20, tl = K[K.length - 1][0], way = z => { if (z <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (z <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (z - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1] + (z - tl) * 1.6; }; if (dt < 0) return; if (e.near) { P[3] = e.near(); } const T = REOF.w;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < e.n; i++) {
    const h = j => hash2(i, j, sd), near = h(1) > 0.5; if (near !== !!pass) continue; const g = h(2) + h(3) - 1, lag = Math.abs(h(4) - 0.35) * e.win * 1.2, s = way(t) - lag; if (s <= 0.005 || s >= 1) continue;
    const [x, y] = reOfBez(P, s), [xb, yb] = reOfBez(P, Math.max(0, s - 0.02)), d = Math.hypot(x - xb, y - yb) || 1, ux = (x - xb) / d, uy = (y - yb) / d, home = 1 - smooth(clamp((s - 0.82) / 0.18, 0, 1)), v = (g * e.W + 3.4 * Math.sin(t * 11 + i * 2.1)) * (0.25 + 0.75 * home) * (0.55 + 0.45 * Math.min(1, s * 4)), X = x - uy * v, Y = y + ux * v, big = 1 - Math.abs(g), l = (near ? 9 : 6.5) * (0.6 + 0.8 * h(5) * h(5)) * (0.6 + 0.6 * big), w = (near ? 1.55 : 1.15) * (0.7 + 0.6 * h(6)), tw = 0.34 * Math.sin(t * 9 + i * 1.7), cx = ux * Math.cos(tw) - uy * Math.sin(tw), cy = ux * Math.sin(tw) + uy * Math.cos(tw);
    for (let k = -l; k <= l * 0.55; k += 0.7) { const f = (k + l) / (l * 1.55), W = w * Math.sin(Math.PI * Math.pow(clamp(f, 0.03, 0.98), 1.5)) + 0.3; for (let b = -W; b <= W; b += 0.8) { const c = f > 0.86 ? 4 : f > 0.66 ? (b < 0 ? 4 : 3) : f > 0.42 ? (b < -W * 0.2 ? 3 : 2) : f > 0.2 ? (b < 0 ? 2 : 1) : 1; fxPx(q, Math.round(X + cx * k - cy * b), Math.round(Y + cy * k + cx * b), T[near ? c : Math.max(0, c - (h(7) > 0.4 ? 2 : 1))]); } }
  }
});
{ const f0 = FX_KINDS.reOfFlock; FX_KINDS.reOfFlock = (q, e, u, dt, t) => { const K = e.run; let s = 1; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { s = lerp(K[i - 1][1], K[i][1], clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]), 0, 1)); break; } const [x, y] = reOfBez(e.P, clamp(s - e.win * 0.35, 0, 1)); e.x = Math.round(x); e.y = Math.round(y); f0(q, e, u, dt, t); }; }
{
  const A = ART.onefell, act0 = A.actFx, st0 = A.state, IDS = OFL_SKILLS.map(oflId).concat(['oflFirst', 'oflHome', 'oflNot']); reQuietSnd(...IDS); for (const k of IDS) FOE_SHAPES[k] = () => {};
  const g0 = View.ghostsOf; View.ghostsOf = function (v, t) { const r = g0.call(this, v, t); return v.art === A ? r.filter(g => g.k === 3) : r; };          // (one of him behind him is enough)
  for (const n in A.poses) for (const c of ['jy', 'roll', 'piv']) if (A.poses[n][c] === undefined) A.poses[n][c] = 0;          // (beaten in the middle of Blazing Rush he had no place to turn about)
  MOVES.oflFirst.camTall = 205; MOVES.oflNot.camTall = 190; A.wide = 44;

  // ---- the body: how bright it burns (0: out, 1: as it always does, more: after it has taken its own back), and where it was hit the fire is out for a moment and you see him
  A.hitFx = function (v, t) { v.reOfH = { t, s: (v.reOfH ? v.reOfH.s : 0) + 1 }; };
  A.state = function (v, p, t, a) {
    st0.apply(this, arguments); const u = v.u, mine = a && a.actor === u; let k = p.oflK * (u.oflUsed ? 1.22 : 1) + (v.reOfUp && t < v.reOfUp + 9 ? 0.18 * (1 - smooth(clamp((t - v.reOfUp - 6) / 3, 0, 1))) : 0), red = 1;
    if (u.oflDue && !u.down) { k = 0.06; red = 1; }
    if (mine && a.id === 'oflNot') { const h = a.blows[0], T0 = a.t0; if (h) k = t < h.L ? 0.06 + 0.75 * smooth(clamp((t - T0 - 0.86) / 0.8, 0, 1)) : 0.8 + 0.5 * smooth(clamp((t - h.L - 0.2) / 0.5, 0, 1)); }
    if (mine && a.id === 'oflFirst' && a.blows[0]) { const L = a.blows[0].L; k *= 1 - 0.8 * smooth(clamp((t - a.t0 - 0.34) / 0.4, 0, 1)) * (1 - smooth(clamp((t - L + 0.5) / 0.3, 0, 1))); p.leanF = (p.leanF || 0) + (t < L - 0.5 && t > a.t0 + 0.7 ? 0.035 * Math.sin((t - a.t0) * 7) : 0); }
    if (mine && a.id === 'oflHome') for (const b of a.blows) { const s = t - b.L; if (s > 0.12 && s < 0.5) { const n = Math.sin(Math.PI * clamp((s - 0.12) / 0.38, 0, 1)); p.leanF = (p.leanF || 0) - 0.2 * n; p.crouch = (p.crouch || 0) + 3 * n; } if (b.i === a.blows.length - 1 && t > b.L + 0.3 && v.reOfUp !== b.L + 0.3) v.reOfUp = b.L + 0.3; }
    const h = v.reOfH, s = h ? t - h.t : 9; p.reOfO = s >= 0 && s < 0.62 ? Math.min(1, s / 0.03) * (1 - smooth(clamp((s - 0.16) / 0.46, 0, 1))) : 0; p.reOfS = h ? h.s : 0; p.oflK = k; p.oflR = red;
  };
  A.draw = function (p, st, o = {}) {
    const J = o.live ? o.live.J : gcSolve(p), f = o.live ? o.live.f : gcFrameInfo(p, J, 0, p.stOn > 0.5, {}); GC.hunterFrame(OF_SP, J, GCH.pal, f, {});
    const d = new Uint32Array(OF_SP.g.getImageData(0, 0, OF_SP.w, OF_SP.h).data.buffer), up = Math.round((p.air || 0) * 0.8), tm = p.oflT || 0, dark = p.oflC || 0, go = p.oflA || 0, f1 = p.oflK == null ? 1 : p.oflK, fl = Math.min(1.25, f1), low = clamp(1 - f1, 0, 1), O = p.reOfO || 0; prBegin(-95, -165, 95, 20);
    let hx = 0, hy = 0, n = 0; for (let y = 0; y < OF_SP.h; y += 2) for (let x = 0; x < OF_SP.w; x += 2) { const c = d[y * OF_SP.w + x]; if (!(c >>> 24)) continue; const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; if (Math.max(r, g, b) - Math.min(r, g, b) < 34 && r > 140) { hx += x; hy += y; n++; } }
    const H = n ? { x: hx / n + OF_SP.ox, y: hy / n + OF_SP.oy - up } : { x: 0, y: -31 - up }, neck = { x: H.x - 4, y: H.y + 9 }, B = { x: H.x - 1, y: H.y + 15 };
    ofScarf(neck, go ? 188 : 202, go || low > 0.7 ? 11 : 8, 2, tm);
    if (fl > 0.2) for (const [x, y, w, h, s] of [[-5, 6, 6.4, 17, 1], [2, 2, 5.4, 11, 4], [-9, 14, 5.4, 14, 2]]) ofFire({ x: H.x + x, y: H.y + y }, w * (0.4 + fl * 0.6), h * fl * (go ? 1.1 : 1), WND_PK.pale, s, go ? -21 : -13, tm);
    prPart(); for (let y = 0; y < OF_SP.h; y++) for (let x = 0; x < OF_SP.w; x++) {
      const c = d[y * OF_SP.w + x]; if (!(c >>> 24)) continue; const X = x + OF_SP.ox, Y = y + OF_SP.oy, r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255, red = (r - Math.max(g, b)) / 255 > 0.17, l = ofLum(c), qx = X - PR.ox, qy = Y - up - PR.oy; if (qx < 0 || qy < 0 || qx >= PR.w || qy >= PR.h) continue;
      const i = qy * PR.SW + qx; let T = red ? (dark > 0.1 && hash2(X, Y, 5) < dark * 1.2 ? OF_DARK : OF_RED) : OF_PALE, L = red ? l * 1.25 + 0.06 : l * lerp(0.2, 1, Math.min(1, f1)) * (1 + Math.max(0, f1 - 1) * 0.5);
      if (O > 0 && !red) { const D = Math.hypot(X - B.x, (Y - up - B.y) * 0.8) + 5 * (hash2(X >> 1, Y >> 1, p.reOfS) - 0.5), Q = 17 * O; if (D < Q - 2.4) { T = REOF.h; L = l * 0.8; } else if (D < Q) { T = OF_PALE; L = 0.9; } }
      PR.col[i] = ofTone(T, L, X, Y); PR.id[i] = PR.cur;
    }
    if (f1 > 0.3) wndMotes({ x: H.x - 4, y: H.y + 14 }, Math.round(12 * Math.min(1.3, f1)), 46, 48, WND_PK.pale, 4, tm); sprKeep(st, true, o.tint, f1 < 0.4 ? '#5c80c0' : '#e8f8ff');
  };
  // between turns a thread of it finds its way back out of the air into the sword, every few seconds
  const id0 = A.idle; A.idle = function (p, t, id, c) { id0.apply(this, arguments); const v = c && c.edgV; if (!v || v.u.down || v.u.oflDue || !v.oflTip) return; const n = Math.floor((t + 0.7) / 3.4); if (v.reOfN === undefined) v.reOfN = n; if (n !== v.reOfN) { v.reOfN = n; const D = View.dirOf(v.u), x = v.oflTip.x, y = v.oflTip.y; Fx.kind('reOfFire', { P: [[x + D * (46 + 20 * hash2(n, 1, 3)), y - 18 - 26 * hash2(n, 2, 3)], [x + D * 34, y - 30], [x + D * 12, y - 12], [x, y]], V: v, W: 2.6, shape: 'cut', t0: t, hold: 0.2, life: 1.1, wave: 7, seed: n % 50 }); } };

  // ---- the one on his knee, who doesn't get up again
  const twin = v => { const st = v.st; if (!st || !st.w) return null; const w = st.w, h = st.h, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(st.c, 0, 0, w, h, 0, 0, w, h); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.34; g.fillStyle = '#2c50a4'; g.fillRect(0, 0, w, h); return { c, w, h, ox: st.ox, oy: st.oy, x: Math.round(v.x), y: Math.round(v.y), flip: v.flip }; };
  const kneeler = (V, u, S, T, L, dir) => { V.props = (V.props || []).filter(o => o.reOfK !== u); V.props.push({ F: V.F, t0: T, t1: L + 0.62, reOfK: u, y: () => S.y - 0.5, draw: (q, t) => {
    const a = q.globalAlpha, k = t - L, X0 = S.x, br = Math.round(0.6 * Math.sin((t - T) * 5)); if (S.flip) { q.save(); q.translate(X0 * 2, 0); q.scale(-1, 1); } const in_ = clamp((t - T) / 0.12, 0, 1);
    for (let j = 0; j < S.h; j++) { const z = k <= 0 ? 0 : clamp((k - 0.2 * hash2(j, 1, 4) - 0.12 * (1 - j / S.h)) / 0.26, 0, 1); if (z >= 1) continue; const go = z * z, sx = go * 150 * (S.flip ? 1 : -1), w = Math.max(3, Math.round(S.w * (1 - go * 0.5))); q.globalAlpha = a * in_ * (1 - 0.6 * go) * 0.94; q.drawImage(S.c, 0, j, S.w, 1, Math.round(X0 + S.ox + (S.flip ? 1 : 1) * -sx * dir * -1), S.y + S.oy + j + (j < S.h * 0.4 ? br : 0), Math.round(S.w * (1 + go * 1.5)), 1); }
    if (S.flip) q.restore(); q.globalAlpha = a; } }); };
  FX_KINDS.reOfPrint = (q, e, u) => { const g = bxFade(u, 0.7), T = RE_G(); for (const [dx, dy, w, h] of [[0, 0, 7, 3], [e.dir * 13, 2, 4, 2], [e.dir * 17, 0, 1, 1], [e.dir * 18, 2, 1, 1], [e.dir * 17, 4, 1, 1]]) for (let y = -h; y <= h; y++) for (let x = -w; x <= w; x++) { const d = Math.hypot(x / (w + 0.4), y / (h + 0.4)); if (d > 1) continue; const X = Math.round(e.x + dx + x), Y = Math.round(e.y + dy + y); if (hash2(X, Y, 9) < g) continue; q.fillStyle = d > 0.7 && y >= 0 ? (u < 0.55 ? REOF.b[hash2(X, 1, 3) > 0.4 ? 4 : 3] : T[3]) : REOF.b[d > 0.6 ? 1 : 0]; q.fillRect(X, Y, 1, 1); } };

  A.actFx = function (V, a, t, due, dir) {
    const u = a.actor, av = V.of(u); if (!av || !IDS.includes(a.id)) return act0.apply(this, arguments);
    reOld(act0, this, arguments, V, k => (k === 'clbGo' || /^ofl/.test(k) ? undefined : null), { lamp: 0.2, sparks: true });
    const K = reDo(V, a, t, due, dir), B = a.blows || [], from = a.move.oflFrom, T0 = a.t0, tip = () => av.oflTip || { x: av.x + dir * 20, y: av.y - 20 }, D = dir;
    const fire = (T, v, P, o) => Fx.kind('reOfFire', Object.assign({ x: v.u.x, y: v.u.y, P, V: av, t0: T, life: 0.5, hitBehind: v.u, seed: 1 + (Math.round(T * 37) % 60) }, o)), hits = fn => B.forEach((b, i) => K.hit(i, (h, x, y, out, v) => fn(h, i, v, out, v.u.x, v.u.y, tip())));
    const dust = (T, x, y, r) => K.dust('d' + Math.round(T * 100), T, x, y, r);
    if (from === 'heroChain') hits((b, i, v, out, x, y, c) => { const P = i === 0 ? [[x + D * 62, y - 84], [x + D * 40, y - 72], [x + D * 6, y - 44], [c.x, c.y]] : i === 1 ? [[x + D * 66, y - 8], [x + D * 44, y - 10], [x + D * 12, y - 22], [c.x, c.y]] : [[x + D * 104, y - 44], [x + D * 66, y - 30], [x + D * 22, y - 24], [c.x, c.y]]; fire(b.L, v, P, { W: i === 2 ? 15 : 11, life: i === 2 ? 0.58 : 0.4, hold: i === 2 ? 0.12 : 0.07, seed: 3 + i * 7, fy: y + 1 }); if (i === 2 && !out) K.jolt('c', b.L, 3.4, { dir, len: 0.2 }); });
    if (from === 'quickSlash') hits((b, i, v, out, x, y, c) => { fire(b.L, v, [[x + D * 92, y - 40], [x + D * 54, y - 32], [x + D * 14, y - 18], [c.x, c.y]], { W: 8.5, life: 0.42, hold: 0.07, rag: 0.24, tooth: 22, seed: 12, wave: 2 }); });
    if (from === 'risingEmber') hits((b, i, v, out, x, y, c) => { fire(b.L, v, i ? [[x + D * 30, y - 128], [x + D * 34, y - 84], [x + D * 14, y - 40], [c.x, Math.min(y, c.y)]] : [[x + D * 26, y - 118], [x + D * 6, y - 96], [x + D * 14, y - 60], [c.x, c.y]], { W: i ? 23 : 15, shape: 'horn', life: i ? 0.62 : 0.46, hold: 0.09, drop: i ? 84 : 0, seed: 21 + i, tooth: 24, side: D, fy: y + 1 }); if (i && !out) { K.jolt('r', b.L, 4.6, { down: true, len: 0.24 }); dust(b.L, x + D * 6, y, 26); } });
    if (from === 'heartfire') { hits((b, i, v, out, x, y, c) => { fire(b.L, v, [[x + D * 92, y - 25], [x + D * 58, y - 27], [x + D * 24, y - 24], [c.x, c.y]], { W: 19, shape: 'horn', mouth: true, life: 0.66, hold: 0.13, rag: 0.24, seed: 31, tooth: 22 }); if (!out) K.jolt('h', b.L, 4.4, { dir, len: 0.22 }); }); const L = B[0] && B[0].L; if (L) K.once('lit', L + 0.46, T => { const p = tip(); K.light(av.x, av.y - 24, 34, T, 0.4, 0.4, [255, 150, 80]); }); }
    if (from === 'cinderWheel') hits((b, i, v, out, x, y, c) => { fire(b.L, v, i ? [[x + D * 58, y - 6], [x + D * 74, y - 74], [x + D * 10, y - 112], [c.x, c.y]] : [[x + D * 14, y - 98], [x + D * 78, y - 86], [x + D * 66, y - 14], [c.x, c.y]], { W: 13, life: 0.54, hold: 0.1, seed: 41 + i * 5, tooth: 17, side: -D, fy: y + 1 }); if (!out) K.furrow('w' + i, b.L, [[b.L, x + D * 34, y + 3, 1], [b.L + 0.03, x + D * 18, y + 6, 3], [b.L + 0.06, x - D * 6, y + 5, 1.4]], {}); });
    if (from === 'searBrand') hits((b, i, v, out, x, y, c) => { if (out) return; fire(b.L, v, i ? [[x + D * 44, y - 66], [x + D * 26, y - 52], [x + D * 2, y - 22], [x - D * 20, y - 1]] : [[x + D * 56, y - 6], [x + D * 34, y - 12], [x - D * 6, y - 26], [x - D * 38, y - 54]], { W: i ? 9.5 : 8.5, life: i ? 0.62 : 0.8, hold: i ? 0.26 : 0.44, rag: 0.22, tooth: 27, seed: 51 + i, pin: true, sp: 40, wave: 0, side: i ? D : -D }); if (i) K.jolt('s', b.L, 3, { dir, len: 0.18 }); });
    if (from === 'blazingRush') { const X = B.map(b => K.tv(b)); hits((b, i, v, out, x, y, c) => { const s = i % 2 ? -1 : 1, hi = z => 0.3 + 0.8 * Math.exp(-(((z - x - D * s * 8) / 26) ** 2)); if (i < 2) fire(b.L, v, [[x - D * s * 74, y + 1], [x - D * s * 30, y + 1], [x + D * s * 24, y + 1], [x + D * s * 92, y + 1]], { W: 34, shape: 'stand', high: hi, life: 0.56, hold: 0.08, rag: 0.12, tooth: 31, seed: 61 + i, pin: true, sp: 210, fy: y + 3 }); else fire(b.L, v, [[x + D * 84, y - 58], [x + D * 52, y - 46], [x + D * 14, y - 26], [c.x, c.y]], { W: 13, life: 0.54, hold: 0.1, seed: 66 }); if (i === 2 && !out) K.jolt('b', b.L, 3.4, { dir, len: 0.2 }); }); }

    if (a.id === 'oflFirst' && B[0]) {
      const L = B[0].L; K.once('kn', T0 + 0.72, T => { K.dust('kn', T, av.x + D * 6, av.y, 15); K.jolt('kn', T, 1.4, { down: true, len: 0.12 }); });
      K.once('two', L - 0.53, T => { const S = twin(av); if (S) kneeler(V, u, S, T, L, D); Fx.kind('reOfPrint', { x: av.x - D * 2, y: av.y + 1, dir: D, t0: T, life: 7, floor: true }); });
      hits((b, i, v, out, x, y, c) => { fire(b.L, v, [[x + D * 74, y - 116], [x + D * 62, y - 66], [x + D * 34, y - 30], [c.x, Math.min(y + 1, c.y)]], { W: 34, shape: 'horn', life: 0.74, hold: 0.1, drop: 104, rag: 0.3, seed: 71, tooth: 30, side: D, fy: y + 2 }); K.jolt('f', b.L, 7, { down: true, len: 0.34 }); K.brk('f', b.L, c.x, y + 3, 30, {}); K.dust('f', b.L, x + D * 8, y, 34); });
    }
    if (a.id === 'oflHome') {
      // what he left behind every time: it comes in from behind the party, goes through them and home. A flock each, at four heights
      const R = u.x, Ry = u.y; B.forEach((b, i) => K.pre(i, 0.62, 'h', (bb, T) => { const v = K.tv(b); if (!v) return; const x = v.u.x, y = v.u.y, h = [20, 34, 12, 26][i], big = i === 3, L = b.L, P = [[x + D * 210, y - 70 - 14 * i], [x + D * 60, y - h - 16], [x - D * 70, y - h + 8], [av.x + D * 12, av.y - 42]], S = z => { let m = 0, bd = 1e9; for (let j = 0; j <= 60; j++) { const q = Math.abs(reOfBez(P, j / 60)[0] - z); if (q < bd) { bd = q; m = j / 60; } } return m; }, sv = S(x + D * 8);
        Fx.kind('reOfFlock', { x, y, P, W: big ? 26 : 17, n: big ? 130 : 78, win: big ? 0.36 : 0.28, run: [[T, 0], [L, sv + 0.04], [L + 0.4, 1]], near: () => [av.x + D * 12, av.y - 42], t0: T, life: 1.6, seed: 81 + i * 3, hitBehind: v.u }); }));
      hits((b, i, v, out) => { if (!out) K.jolt('m' + i, b.L, i === 3 ? 4 : 1.8, { dir: -D, len: 0.16 }); });
    }
    if (a.id === 'oflNot' && B[0]) {
      const L0 = B[0].L, L1 = B[B.length - 1].L; K.jolt('n', L0, 5, { dir: -D, len: 0.4 });
      B.forEach((b, i) => { const v = K.tv(b); if (!v) return; const one = (T, P, o) => Fx.kind('reOfFire', Object.assign({ x: v.u.x, y: v.u.y, P, t0: T, hitBehind: v.u, fy: v.u.y + 2 }, o)), x = v.u.x, y = v.u.y;
        K.pre(i, 0.5, 'n', (bb, T) => one(T, [[x + D * 8, y - 3], [x - D * 30, y - 9], [lerp(x, av.x, 0.6), lerp(y, av.y, 0.6) - 13], [av.x + D * 8, av.y - 9]].reverse(), { W: 7, run: [[T, 0.03], [b.L - 0.01, 1]], win: 0.4, end: 0.16, life: 0.8, tooth: 15, sp: -190, wave: 3, seed: 81 + i }));          // (it comes over the floor to each of them, and stands up where they are)
        K.pre(i, 0.05, 'u', (bb, T) => [[[4, 2], [0, -36], [36, -60], [42, -116], 19, 0.8, 0.26], [[34, 2], [30, -20], [60, -36], [62, -74], 12, 0.7, 0.2], [[-20, 2], [-26, -14], [-2, -28], [2, -54], 9.5, 0.62, 0.16]].forEach(([p0, p1, p2, p3, W, life, hold], j) => one(T + 0.03 * j, [p0, p1, p2, p3].map(([m, n]) => [x + D * m, y + n]), { shape: 'horn', W, life, hold, rag: 0.2, tooth: 23 - 3 * j, sp: -170, wave: 3, side: j % 2 ? 1 : -1, seed: 91 + i * 4 + j * 9 }))); });
      hits((b, i, v, out) => { if (!out) K.dust('n' + i, b.L, v.u.x - D * 6, v.u.y, 22); }); K.once('in', L1 + 0.5, T => { K.light(av.x, av.y - 26, 90, T, 0.7, 0.4, [120, 170, 255]); });
    }
  };
  A.cineDark = (V, a, t) => { const L = a.blows[0] && a.blows[0].L, T0 = a.t0, E = a.blows[a.blows.length - 1]; if (!L) return 0; if (a.id === 'oflFirst') return 0.46 * smooth(clamp((t - T0 - 0.4) / 0.5, 0, 1)) * (1 - smooth(clamp((t - L - 0.1) / 0.5, 0, 1))); if (a.id === 'oflNot') return 0.56 * smooth(clamp((t - T0) / 0.3, 0, 1)) * (1 - smooth(clamp((t - E.L - 0.3) / 0.6, 0, 1))); return 0; };
  // he comes on kneeling and out. What he burned with runs back to him over the stone from four sides and up the blade, and he's lit
  ARRIVE.onefell = Object.assign({}, ARRIVE.onefell, { cues: [[0.02, (V, v, t) => { v.reOfIn = t; Sfx.play('oflUp', 0, { dur: 1 }); const x = v.u.x, y = v.u.y, D = View.dirOf(v.u);
    [[-150, 16, 0], [140, -22, 0.12], [-96, -34, 0.24], [104, 26, 0.34]].forEach(([dx, dy, w], i) => { const P = [[x + dx, y + dy], [x + dx * 0.62, y + dy * 1.15], [x + dx * 0.24, y + dy * 0.7], [x - D * 6, y + (dy > 0 ? 3 : -3)]]; Fx.kind('reOfFire', { x, y, P, W: 19, shape: 'stand', high: z => 0.45 + 0.75 * clamp(1 - Math.abs(z - x) / 110, 0, 1), win: 0.62, run: [[t + w, 0.02], [t + w + 0.62, 0.98], [t + w + 0.66, 1]], end: 0.42, t0: t + w, life: 1.3, rag: 0.45, tooth: 26, sp: 240, wave: 0, seed: 71 + i * 5, sy: y + dy * 0.5 }); });
  }], [1.02, (V, v, t) => { const x = v.u.x, y = v.u.y, D = View.dirOf(v.u); Fx.kind('reOfFire', { x, y, P: [[x + D * 8, y - 88], [x + D * 14, y - 60], [x + D * 4, y - 30], [x - D * 4, y - 10]], V: v, W: 17, shape: 'horn', t0: t, life: 0.7, hold: 0.1, drop: 30, seed: 93, tooth: 22, side: D, fy: y + 1 }); Fx.dust({ x, y, dir: 1, n: 6, t0: t }); V.shake = { t0: t, amp: 3, down: true, len: 0.2 }; }]] });
  { const s0 = A.state; A.state = function (v, p, t) { s0.apply(this, arguments); if (v.reOfIn != null && t < v.reOfIn + 2) p.oflK *= lerp(0.1, 1, smooth(clamp((t - v.reOfIn - 0.96) / 0.24, 0, 1))); }; }
  reKeys('oflNot', { lead: [[0.95, 'kneel', 0], [1.5, 'brandLow', 0.55, null], [1.78, 'cwLow', 0.26]], blows: [[[0, 'reRise', 0.14, 'in'], [0.2, 'brandHigh', 0.2, 'out']]], tail: [[0.55, 'guard', 0.34], [1.0, 'idle', 0.34]] });
}
