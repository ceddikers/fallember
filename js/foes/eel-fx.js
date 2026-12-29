'use strict';
// THE CLOUD EEL'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: eel-moves.js; body: eel.js).
//
// A low bank of cloud lies right across the stage while it is here, and everything it does comes down out of that: a tail, a coil,
// its head, its whole length. Its lightning is inside it. It shows through the skin, it lights the cloud from within, and only lets
// go at the end: forked, jagged, gone in a moment, with water thrown off the hide.

const CE_BOLT = ['#ffffff', '#d6f4ff', '#8ad2ff', '#3f92e6', '#2450a4'], CE_Y = FIGHT_Y + CE_CL;
// a jagged bolt from A to B that isn't the same twice: w its core, n its side forks
function ceBolt(q, A, B, t, o = {}) {
  const fr = Math.floor(t * 24), sd = (o.seed || 1) * 7 + fr, L = Math.hypot(B.x - A.x, B.y - A.y) || 1, N = Math.max(3, Math.ceil(L / 9)), nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L, w = o.w || 2, show = o.show == null ? 1 : o.show, P = [];
  for (let i = 0; i <= N; i++) { const k = i / N, j = i === 0 || i === N ? 0 : (hash2(i, sd, 3) - 0.5) * (o.j || 15) * Math.min(1, L / 50); P.push({ x: lerp(A.x, B.x, k) + nx * j, y: lerp(A.y, B.y, k) + ny * j }); }
  const seg = (a, b, W, C) => { const l = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)); for (let i = 0; i <= l; i += 0.8) { const x = Math.round(lerp(a.x, b.x, i / l)), y = Math.round(lerp(a.y, b.y, i / l)), h = Math.ceil(W); q.fillStyle = C; q.fillRect(x - (h >> 1), y - (h >> 1), h, h); } }, n = Math.max(1, Math.round(N * show)), dim = o.dim ? Math.floor(o.dim * 3) : 0;
  for (let i = 0; i < n; i++) seg(P[i], P[i + 1], w + 2, CE_BOLT[Math.min(4, 3 + dim)]);
  for (let i = 1; i < n; i++) if (hash2(i, sd, 9) < (o.forks == null ? 0.5 : o.forks)) { let a = P[i], an = Math.atan2(B.y - A.y, B.x - A.x) + (hash2(i, sd, 5) - 0.5) * 2; for (let j = 0; j < 3; j++) { const l = (4 + 9 * hash2(i, j, sd)) * (w > 2 ? 1.5 : 1), b = { x: a.x + Math.cos(an) * l, y: a.y + Math.sin(an) * l }; seg(a, b, j ? 1 : 2, CE_BOLT[Math.min(4, 2 + (j > 1 ? 1 : 0) + dim)]); a = b; an += (hash2(i, j, sd + 4) - 0.5) * 1.6; } }
  for (let i = 0; i < n; i++) seg(P[i], P[i + 1], w, CE_BOLT[Math.min(4, (i % 3 ? 0 : 1) + dim)]);
}
FX_KINDS.ceBolt = (q, e, u, dt, t) => { if (u > 0.35 && hash2(Math.floor(t * 30), e.seed, 2) < u) return; ceBolt(q, e.A, e.B, t, { w: (e.w || 3) * (1 - u * 0.5), seed: e.seed, j: e.j, show: e.run ? clamp(dt / e.run, 0.1, 1) : 1, dim: u * 0.8, forks: e.forks }); };
// where it lands: forks thrown out round them, standing for an instant, then crawling off
FX_KINDS.ceForks = (q, e, u, dt, t) => {
  const n = e.n || 7, fr = Math.floor(dt / 0.06); for (let i = 0; i < n; i++) { if (hash2(i, fr, e.seed) < u * 1.1) continue; const an = (e.a0 == null ? i / n * TAU : lerp(e.a0, e.a1, (i + 0.5) / n) * D2R) + (hash2(i, fr, e.seed + 1) - 0.5) * 0.7, l = e.R * (0.5 + 0.6 * hash2(i, fr, e.seed + 2)) * (0.6 + 0.4 * easeOut(clamp(dt / 0.08, 0, 1))), r0 = e.R * u * 0.6; ceBolt(q, { x: e.x + Math.cos(an) * r0, y: e.y + Math.sin(an) * r0 * (e.sq || 1) }, { x: e.x + Math.cos(an) * (l + r0), y: e.y + Math.sin(an) * (l + r0) * (e.sq || 1) }, t, { w: u < 0.25 ? 2 : 1, j: 9, seed: e.seed + i, forks: 0.35, dim: u * 0.7 }); }
};
// water knocked off: drops flung out, long while they're quick
FX_KINDS.ceDrops = (q, e, u, dt) => {
  for (let i = 0; i < e.n; i++) { const z = j => hash2(i, j, e.seed), an = lerp(e.a0 == null ? -170 : e.a0, e.a1 == null ? -10 : e.a1, z(1)) * D2R, sp = (e.v || 130) * (0.4 + 0.9 * z(2)), vx = Math.cos(an) * sp + (e.vx || 0), vy = Math.sin(an) * sp, x = e.x + (z(5) - 0.5) * (e.w || 8) + vx * dt, y = e.y + vy * dt + 210 * dt * dt; if ((e.fy && y > e.fy) || dt > e.life * (0.55 + 0.45 * z(3))) continue; const Vy = vy + 420 * dt, l = Math.hypot(vx, Vy) || 1, n = clamp(l / 60, 1, 4); for (let j = 0; j < n; j++) { q.fillStyle = ['#e8f6ff', '#9cc6e0', '#4f7c9c'][Math.min(2, j)]; q.fillRect(Math.round(x - vx / l * j * 1.4), Math.round(y - Vy / l * j * 1.4), 1, 1); } }
};
// a bit of cloud torn off and left to come apart
FX_KINDS.ceTear = (q, e, u, dt) => {
  const R = e.R * (0.6 + 0.7 * easeOut(u)), x0 = e.x + (e.vx || 0) * dt, y0 = e.y + (e.vy || 10) * dt; for (let y = -R; y <= R; y += 1) for (let x = -R; x <= R; x += 1) { const d = Math.hypot(x, y * (e.sq || 1.5)) / R; if (d > 1) continue; const n = bzNoise((x + e.seed * 9) / 5 + dt * 2, y / 4 - dt * 3, e.seed); if (n < 0.34 + u * 0.75 - (1 - d) * 0.3 || (u > 0.4 && (x + y) & 1)) continue; q.fillStyle = e.lit && n > 0.62 ? '#7fa8c8' : n - d * 0.3 > 0.42 ? '#33475f' : '#1b2839'; q.fillRect(Math.round(x0 + x), Math.round(y0 + y), 1, 1); }
};

// ---------------------------------------------------------------- the low cloud: two drifting banks, and whatever is alight inside them
const CE_BANK = {}, CE_LIT = ['#14284a', '#1e4070', '#2f68a4', '#4f94cc', '#86c4ea'];
function ceBank(k) {
  if (k === 'lit' && !CE_BANK.lit) ceBank(0);
  if (CE_BANK[k]) return CE_BANK[k]; const W = 480, H = 112, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), T = k ? ['#070b14', '#0a101c', '#0f1726', '#151f31', '#1d2a3e'] : ['#0a111d', '#101a2a', '#18253a', '#22334b', '#31455f'];
  // heaped puffs, back ones first: each a ball with a ragged edge, lit along its top left, dark underneath
  const z = k === 1 ? 40 : 0, P = []; for (let i = 0; i < 74; i++) { const r = 15 + 17 * hash2(i, z + 1, 3), row = i / 74; P.push({ x: hash2(i, z + 2, 5) * W, y: 40 + row * 36 + (hash2(i, z + 3, 7) - 0.5) * 16, r, s: 1.35 + 0.5 * hash2(i, z + 4, 9) }); }
  // The lit bank uses the same silhouette as the near bank. Rasterize both
  // palettes together, testing puffs only inside their maximum noisy radius.
  const lit = k === 0 ? document.createElement('canvas') : null;
  if (lit) { lit.width = W; lit.height = H; }
  const im = g.createImageData(W, H), pixels = new Uint32Array(im.data.buffer);
  const glow = lit && g.createImageData(W, H), light = glow && new Uint32Array(glow.data.buffer);
  const colors = T.map(hex => packRGB(...hexRGB(hex)));
  const bright = CE_LIT.map(hex => packRGB(...hexRGB(hex)));
  const seen = new Uint8Array(W * H);
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i], r = p.r * 1.25, rx = p.s * r;
    for (let y = Math.max(0, Math.ceil(p.y - r)); y <= Math.min(H - 1, p.y + r); y++) {
      const dy = (y - p.y) / p.r;
      for (let xx = Math.ceil(p.x - rx); xx <= p.x + rx; xx++) {
        const x = (xx + W) % W, j = y * W + x;
        if (seen[j]) continue;
        const dx = (xx - p.x) / (p.s * p.r), d2 = dx * dx + dy * dy;
        if (d2 >= 1.5625) continue;
        const n1 = bzNoise(x / 6, y / 5, 9) - 0.5, n2 = bzNoise(x / 2.6, y / 2.4, 4) - 0.5;
        const d = Math.sqrt(d2) + (n1 * 0.34 + n2 * 0.16) * (x > W - 24 || x < 24 ? 0.5 : 1);
        if (d >= 1) continue;
        seen[j] = 1;
        if (d > 0.93 && ((x + y) & 1) && y > 60) continue;
        const shade = clamp(Math.round(1.5 - dy * 1.9 - dx * 0.7 + (0.55 - y / H) * 1.8 + n1 * 1.5), 0, 4);
        pixels[j] = colors[shade];
        if (light) light[j] = bright[shade];
      }
    }
  }
  g.putImageData(im, 0, 0);
  if (lit) { lit.getContext('2d').putImageData(glow, 0, 0); CE_BANK.lit = lit; }
  return (CE_BANK[k] = c);
}
FX_KINDS.ceSky = (q, e, u, dt, t) => {
  const v = e.V.vis && e.V.vis.find(w => ceIs(w.u)), out = e.gone == null ? 0 : clamp((t - e.gone) / 1.8, 0, 1), al = clamp(dt / 0.01, 0, 1) * (1 - out); if (al <= 0) return; const y0 = CE_Y - 74 - out * 30, put = (k, sp, dy, a) => { const c = ceBank(k), o = ((t * sp) % 480 + 480) % 480; q.globalAlpha = a; for (let x = -160 - o; x < 800; x += 480) q.drawImage(c, Math.round(x), Math.round(y0 + dy)); q.globalAlpha = 1; };
  put(1, 3, -12, al * 0.92); put(0, 7, 4, al);
  // lit from inside: wherever the charge, or something about to come down, is
  const L = []; if (v && v.p && v.p.bd >= 0) { const G = ceRig(v.p), p = G.pt(v.p.bd); if (p.y < G.CL + 12) L.push([v.x + (v.flip ? -1 : 1) * p.x, v.y + p.y, 40, 1]); } for (const z of e.glow) if (t >= z.t0 && t < z.t1) { const p = z.at(t); L.push([p.x, p.y, p.r || 40, p.a == null ? 1 : p.a]); }
  if (!L.length) return;
  if (!CE_BANK.mask) {
    const c = document.createElement('canvas'); c.width = 260; c.height = 180;
    CE_BANK.mask = c;
  }
  const M = CE_BANK.mask, mg = M.getContext('2d');
  for (const [x, y, r, a] of L) {          // (the same cloud drawn pale, fading out from the light)
    const c = ceBank('lit'), o = ((t * 7) % 480 + 480) % 480, R = r * 1.5 * (0.94 + 0.06 * Math.sin(t * 43)), X0 = Math.round(x) - 130, Y0 = Math.round(y) - 90; mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, 260, 180); for (let X = -160 - o; X < 800; X += 480) mg.drawImage(c, Math.round(X) - X0, Math.round(y0 + 4) - Y0);
    mg.globalCompositeOperation = 'destination-in'; const G = mg.createRadialGradient(130, 90, 0, 130, 90, R); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(0.3, 'rgba(0,0,0,0.75)'); G.addColorStop(0.65, 'rgba(0,0,0,0.25)'); G.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = G; mg.fillRect(0, 0, 260, 180); q.globalAlpha = clamp(a, 0, 1) * al * 0.85; q.drawImage(M, X0, Y0); q.globalAlpha = 1;
  }
};
ART.cloudeel.drawBack = function (q, v, t) {          // (kept last in the list, so the cloud is in front of the body and of whatever hangs out of it)
  const F = View.F; if (!View.ceSky || View.ceSky.F !== F) View.ceSky = Object.assign(Fx.kind('ceSky', { V: View, t0: t - 1, life: 1e6, glow: [] }), { F });
  const e = View.ceSky, i = Fx.list.indexOf(e); if (i >= 0) Fx.list.splice(i, 1); const k = Fx.list.findIndex(z => z.ceTop); if (k < 0) Fx.list.push(e); else { const T = Fx.list.filter(z => z.ceTop), R = Fx.list.filter(z => !z.ceTop); Fx.list.length = 0; Fx.list.push(...R, e, ...T); } e.glow = e.glow.filter(z => t < z.t1); if (v.u.down && e.gone == null) e.gone = t + 1.1; if (!v.u.down) e.gone = null;
};
const ceGlow = z => { if (View.ceSky) View.ceSky.glow.push(z); };

// ---------------------------------------------------------------- parts of it come down out of the cloud
// Constrict: from the cloud, twice round them, and the end of it hanging. half b: what passes behind them
function ceCoilPath(e, T) {
  const v = e.V.of(e.tgt), X = v ? v.x : e.x, Y = v ? v.y + (v.lift || 0) : e.y, dn = 1 - Math.pow(1 - clamp((T - e.L0 + 0.34) / 0.34, 0, 1), 2), sq = smooth(clamp((T - e.L1 + 0.1) / 0.1, 0, 1)) * (1 - smooth(clamp((T - e.L1 - 0.35) / 0.3, 0, 1))), up = easeIn(clamp((T - e.L1 - 0.45) / 0.5, 0, 1)), off = -(1 - dn) * 190 - up * 230, rx = lerp(24, 18, dn) - 5 * sq + 4 * up, P = [];
  P.push([X + 34, CE_Y - 40 + off * 0.2, 9.5], [X + 36 + 3 * Math.sin(T * 3), lerp(CE_Y, Y - 60, 0.5) + off * 0.6, 9.2]); const N = 22; for (let i = 0; i <= N; i++) { const k = i / N, an = 0.2 + k * TAU * 1.9; P.push([X + Math.cos(an) * rx, Y - 49 + 38 * k + Math.sin(an) * 5.5 + off, lerp(8.8, 4.2, k)]); } P.push([X + rx + 10, Y - 3 + off, 2.4], [X + rx + 19, Y - 9 + off + 2 * Math.sin(T * 5), 1]); return P;
}
FX_KINDS.ceCoilFx = (q, e, u, dt, t) => {
  const T = e.t0 + dt, P = ceCoilPath(e, T), D = ceSpline(P), parts = []; let a = -1; const Y = i => (D[i + 1] || D[i]).x - D[i].x; for (let i = 0; i < D.length; i++) { const behind = Y(i) > 0 && D[i].s > 40 && i < D.length - 14, on = (e.half === 'b') === behind; if (on && a < 0) a = i; if ((!on || i === D.length - 1) && a >= 0) { if (i - a > 2) parts.push([Math.max(0, a - 1), Math.min(D.length - 1, i + 1)]); a = -1; } }
  const r = clamp((T - e.L1 + 0.3) / 0.3, 0, 1), S = D[D.length - 1].s; cePart(q, P, T, { parts, flow: -T * 4, at: r > 0 && r < 1 ? r * S * 0.75 : null, wide: 20, all: T > e.L1 && T < e.L1 + 0.35 ? 1 - (T - e.L1) / 0.35 : 0, ft: Math.floor(T * 14) });
};
// Cloud Dive: the head, straight down, and its neck after it
FX_KINDS.ceDiveFx = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = e.V.of(e.tgt), X = v ? v.x : e.x, Y = v ? v.y : e.y, dn = easeIn(clamp((T - e.L + 0.16) / 0.16, 0, 1)), up = smooth(clamp((T - e.L - 0.34) / 0.6, 0, 1)), y = lerp(CE_Y - 60, Y - 52, dn) - up * (Y - CE_Y + 70), sh = T > e.L && up <= 0 ? Math.sin(T * 34) * 3 * (1 - (T - e.L) / 0.34) : 0, jaw = T < e.L ? 46 : up > 0 ? 8 : 3; if (y < CE_Y - 58 && T > e.L) return;
  cePart(q, [[X + sh, y, 9], [X + 1 + sh * 0.6, y - 18, 11], [X + 9 - sh, y - 60, 12], [X + 3, y - 110, 12], [X + 8, y - 190, 11]], T, { flip: true, flow: T * 40, frill: 8, head: { ha: 84 + sh * 2, jaw, fr: 1, wh: 0.2, mo: 0.9 * (T < e.L + 0.1 ? 1 : 0.3), ch: 0.3, z: 1.4 } });
};
// Tail Whip / Live Wire: where the end of it is at T: in from the far side, through each of them as the blow lands, out and up
function ceTip(e, T) { const K = e.K; let i = 1; while (i < K.length - 1 && K[i].t < T) i++; const a = K[i - 1], b = K[i], z = K[Math.max(0, i - 2)], c = K[Math.min(K.length - 1, i + 1)], k = clamp((T - a.t) / (b.t - a.t), 0, 1), h = m => { const va = (b[m] - z[m]) / Math.max(0.01, b.t - z.t) * (b.t - a.t), vb = (c[m] - a[m]) / Math.max(0.01, c.t - a.t) * (b.t - a.t), k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * a[m] + (k3 - 2 * k2 + k) * va + (-2 * k3 + 3 * k2) * b[m] + (k3 - k2) * vb; }; return { x: h('x'), y: h('y') }; }
function ceTailPath(e, T) { const p = ceTip(e, T), o = ceTip(e, T - 0.09), q = ceTip(e, T - 0.2), rx = lerp(p.x, e.mx, 0.35) + 14, P = []; P.push([p.x, p.y, 1.1], [lerp(p.x, o.x, 0.35) + 5, p.y - 9, 3], [lerp(p.x, o.x, 0.8) + 10, lerp(p.y, CE_Y, 0.22), 5.4], [lerp(p.x, q.x, 0.7) + 14, lerp(p.y, CE_Y, 0.5), 7.4], [lerp(rx, q.x, 0.3) + 6, lerp(p.y, CE_Y, 0.8), 9], [rx, CE_Y - 30, 10.4], [rx + 10, CE_Y - 70, 11]); return P; }
FX_KINDS.ceTailFx = (q, e, u, dt, t) => { const T = e.t0 + dt; cePart(q, ceTailPath(e, T), T, { flow: T * 10, frill: 7, side: -1, dir: -1, all: e.live ? 0.75 + 0.25 * Math.sin(T * 40) : 0, ft: Math.floor(T * 16) }); };
// Rain Ring: its back, going round under the cloud
FX_KINDS.ceHumps = (q, e, u, dt, t) => {
  const T = e.t0 + dt, k = smooth(clamp(dt / 0.4, 0, 1)) * (1 - smooth(clamp((dt - e.life + 0.4) / 0.4, 0, 1))), H = [0, 1, 2].map(i => { const an = dt * 3.4 + i * TAU / 3; return { x: e.x + Math.cos(an) * 96, d: (46 + 18 * Math.sin(an)) * k, z: Math.sin(an), w: 30 + 14 * Math.abs(Math.sin(an)), i }; }).sort((a, b) => a.z - b.z);
  for (const h of H) if (h.d > 4) cePart(q, [[h.x - h.w - 8, CE_Y - 46, 9], [h.x - h.w * 0.75, CE_Y - 22, 10], [h.x - h.w * 0.3, CE_Y - 12 + h.d, 11], [h.x + h.w * 0.3, CE_Y - 12 + h.d, 11], [h.x + h.w * 0.75, CE_Y - 22, 10], [h.x + h.w + 8, CE_Y - 46, 9]], T, { flow: -T * 130 * (Math.cos(dt * 3.4 + h.i * 2) > 0 ? 1 : -1), far: h.z < 0, frill: 5, side: -1 });
};
FX_KINDS.ceRainFx = (q, e, u, dt, t) => {
  const on = Math.min(1, dt / 0.35, (e.life - dt) / 0.4); for (let i = 0; i < 120; i++) { if (hash2(i, 1, 4) > on) continue; const z = j => hash2(i, j, 4), ph = (dt * (2.1 + z(2) * 0.6) + z(3)), n = Math.floor(ph), k = ph - n, an = hash2(i, n, 9) * TAU, R = 0.72 + 0.34 * hash2(i, n, 5), gx = e.x + Math.cos(an) * e.rx * R, gy = e.y + Math.sin(an) * e.ry * R; if (k < 0.82) { const y = lerp(CE_Y + 4, gy, k / 0.82); q.fillStyle = z(4) < 0.4 ? '#9cc6e0' : '#4f7c9c'; q.fillRect(Math.round(gx + (gy - y) * 0.05), Math.round(y - 9), 1, 9); } else { const r = (k - 0.82) / 0.18 * 5; q.fillStyle = '#7fb0cc'; q.fillRect(Math.round(gx - r), Math.round(gy), 2, 1); q.fillRect(Math.round(gx + r), Math.round(gy), 2, 1); q.fillRect(Math.round(gx - r * 0.5), Math.round(gy - 3 + r * 0.4), 1, 1); } }
};
FX_KINDS.ceWet = (q, e, u, dt, t) => {          // (the ground it has wetted, shining in a ring)
  const on = smooth(clamp(dt / 0.9, 0, 1)) * (1 - clamp((dt - e.life + 0.9) / 0.9, 0, 1)); for (let y = -e.ry * 1.25; y <= e.ry * 1.25; y++) for (let x = -e.rx * 1.2; x <= e.rx * 1.2; x++) { const d = Math.hypot(x / e.rx, y / e.ry); if (d < 0.62 || d > 1.16) continue; const n = bzNoise(x / 11, y / 3.2, 6) - Math.abs(d - 0.9) * 1.1; if (n < 0.62 - on * 0.4) continue; const g = bzNoise(x / 9 + t * 0.6, y / 1.6, 11); q.globalAlpha = 0.5; q.fillStyle = g > 0.72 ? '#8fc4dc' : g > 0.6 ? '#3c6480' : '#0c1626'; q.fillRect(Math.round(e.x + x), Math.round(e.y + y), 1, 1); } q.globalAlpha = 1;
};
FX_KINDS.ceCrawl = (q, e, u, dt, t) => {          // (the charge finding its way along the wet ground)
  const k = clamp(dt / e.D, 0, 1), P = e.P, N = P.length - 1, f = k * N, off = clamp((dt - e.D) / (e.life - e.D), 0, 1), w = off > 0 ? 1 : 2; for (let i = Math.max(0, Math.floor(f - 6)); i < f; i++) { const a = P[i], b = P[Math.min(N, i + 1)], r = Math.min(1, f - i); if (off > 0 && hash2(i, Math.floor(t * 20), 3) < off) continue; ceBolt(q, a, { x: lerp(a.x, b.x, r), y: lerp(a.y, b.y, r) }, t, { w, j: 7, seed: e.seed + i, forks: 0.3, dim: off * 0.7 }); }
};
for (const k of ['ceWet', 'ceCrawl']) FX_FLOOR.add(k);
// Whisker Lash: the whisker goes out in a wave and cracks at its end
FX_KINDS.ceLashFx = (q, e, u, dt, t) => {
  const T = e.t0 + dt, v = e.V.of(e.act.actor); if (!v || !v.p) return; const G = ceRig(v.p), s = v.flip ? -1 : 1, n = ceOn(G.H, G.a, 43, -2), A = { x: v.x + s * n.x, y: v.y + n.y }, out = clamp(dt / e.D, 0, 1), bk = smooth(clamp((dt - e.D - 0.08) / 0.3, 0, 1)), k = easeIn(out) * (1 - bk), B = { x: lerp(A.x, e.x, k), y: lerp(A.y, e.y, k) }, L = Math.hypot(B.x - A.x, B.y - A.y), N = Math.ceil(L / 1.2), nx = -(B.y - A.y) / (L || 1), ny = (B.x - A.x) / (L || 1);
  for (let i = 0; i <= N; i++) { const f = i / N, am = e.up * (34 * Math.sin(Math.PI * f) * (1 - easeIn(out)) + 9 * Math.sin(f * 7 - T * 30) * f * (bk > 0 ? 1 : 0.4) * Math.sin(Math.PI * f)), x = Math.round(A.x + (B.x - A.x) * f + nx * am), y = Math.round(A.y + (B.y - A.y) * f + ny * am), hot = f > out * 1.3 - 0.5 && bk < 0.4; q.fillStyle = '#16283c'; q.fillRect(x - 1, y - 1, 3, 3); q.fillStyle = hot ? '#d6f4ff' : '#6f98b4'; q.fillRect(x, y, f < 0.7 ? 2 : 1, f < 0.7 ? 2 : 1); if (hot && hash2(i, Math.floor(t * 30), 3) < 0.12) { q.fillStyle = '#8ad2ff'; q.fillRect(x + Math.round((hash2(i, 2, Math.floor(t * 30)) - 0.5) * 8), y + Math.round((hash2(i, 4, Math.floor(t * 30)) - 0.5) * 8), 1, 1); } }
};
FX_KINDS.ceCrack = (q, e, u, dt) => {          // (the crack of it: a hard little star)
  const r = e.R * (0.5 + 0.5 * easeOut(Math.min(1, dt / 0.05))), k = 1 - u; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + e.seed, l = r * (i % 2 ? 0.5 : 1); for (let d = r * u; d < l; d += 0.8) { const w = Math.max(1, Math.round(3 * (1 - d / l) * k)); q.fillStyle = d < l * 0.45 ? '#ffffff' : d < l * 0.75 ? '#bfe8ff' : '#5aa8e8'; q.fillRect(Math.round(e.x + Math.cos(an) * d - w / 2), Math.round(e.y + Math.sin(an) * d - w / 2), w, w); } }
};
// ---------------------------------------------------------------- The Long Way Round
const CE_WAY = [[-34, 420], [10, 330], [34, 220], [46, 118], [104, 52], [210, 30], [330, 22], [452, 32], [546, 66], [598, 138], [592, 210], [548, 244]];
const ceWay = (() => { let D; return () => D || (D = ceSpline(CE_WAY.map(([x, y]) => [x, y, 12]))); })();
function ceRound(e, T) {          // where it all is at T: how far the head has got, how far off it has gone, and the lunge
  const s = T - e.a.t0, LL = e.Lz - e.a.t0; return { in: clamp((s - 0.85) / 1.5, 0, 1), go: easeIn(clamp((s - LL + 0.26) / 0.26, 0, 1)) * (1 - smooth(clamp((s - LL - 0.4) / 0.5, 0, 1))), wind: smooth(clamp((s - LL + 0.85) / 0.55, 0, 1)) * (1 - clamp((s - LL + 0.26) / 0.2, 0, 1)), off: easeIn(clamp((s - LL - 0.55) / 0.85, 0, 1)) };
}
function ceBeadS(e, T) {          // the light, px from the tail: past each of them on time, round and round, then to its head
  const W = ceWay(), Z = W[W.length - 1].s, K = e.K; let A = 0; const C = K.map((k, i) => { const c = k.s + i * Z; return [k.t, c]; }); C.push([e.Lz - 0.24, (K.length + 1) * Z]); C.unshift([K[0].t - 0.9, 0]);
  if (T < C[0][0] || T > C[C.length - 1][0]) return -1; for (let i = 1; i < C.length; i++) if (T <= C[i][0]) { A = lerp(C[i - 1][1], C[i][1], (T - C[i - 1][0]) / (C[i][0] - C[i - 1][0])); break; } return A % Z;
}
FX_KINDS.ceWayFx = (q, e, u, dt, t) => {
  const T = e.t0 + dt, W = ceWay(), Z = W[W.length - 1].s, R = ceRound(e, T), hd = lerp(0, Z, 1 - Math.pow(1 - R.in, 1.35)); if (R.off >= 1) return; const P = [], sway = i => 5 * Math.sin(T * 1.3 + i * 0.05), v = e.V.of(e.tgt), X = v ? v.x : e.x, Y = v ? v.y - 26 : e.y;
  for (let d = hd; d > 0; d -= 34) { let i = 0; while (i < W.length - 1 && W[i].s < d) i++; const p = W[i]; P.push([p.x + sway(i), p.y + 3 * Math.sin(T * 1.7 + i * 0.04) - R.off * 330, 12.5 * clamp((d + 40) / 320, 0.35, 1), d]); } if (P.length < 3) return;
  let ha = Math.atan2(P[0][1] - P[1][1], P[0][0] - P[1][0]); const st = smooth(clamp((R.in - 0.86) / 0.14, 0, 1)), aim = Math.atan2(Y - P[0][1], X - P[0][0]); ha += (((aim - ha) % TAU + TAU * 1.5) % TAU - Math.PI) * st;
  if (R.wind > 0) { P[0][0] += 26 * R.wind; P[0][1] -= 20 * R.wind; } if (R.go > 0) { const hx = X + 48, hy = Y - 22, k = R.go; P[0][0] = lerp(P[0][0], hx, k); P[0][1] = lerp(P[0][1], hy, k); P.splice(1, 1, [lerp(P[1][0], hx + 40, k), lerp(P[1][1], hy - 24, k), 11], [lerp(P[1][0], (hx + P[1][0]) / 2 + 30, k), lerp(P[1][1], (hy + P[1][1]) / 2 - 12, k), 12]); ha = lerp(ha, Math.atan2(26, -48), k * st); }
  const bs = ceBeadS(e, T), D0 = ceSpline(P.map(p => p.slice(0, 3))), S = D0[D0.length - 1].s, at = bs < 0 ? null : clamp((hd - bs) / hd, 0, 1) * S, deg = Math.PI - ha;
  if (bs >= 0) { let i = 0; while (i < D0.length - 1 && D0[i].s < at) i++; e.lamp.x = D0[i].x; e.lamp.y = D0[i].y + 28; e.lamp.on = true; } else e.lamp.x = -999;
  const hot = T > e.Lz - 0.26 && T < e.Lz + 0.45, jaw = R.wind > 0 || (R.go > 0 && T < e.Lz) ? 8 + 40 * Math.max(R.wind, R.go) : T >= e.Lz && R.go > 0.5 ? 3 : 8; cePart(q, P.map(p => p.slice(0, 3)), T, { flip: true, flow: T * (30 + 60 * R.in), at, wide: 30, all: hot ? 0.8 : 0, ft: Math.floor(T * 14), frill: 8, side: 1, x0: -60, x1: 700, y0: -24, y1: 372, head: { ha: deg * 180 / Math.PI, jaw, fr: 0.5 + 0.5 * Math.max(R.wind, R.go), wh: 0.15, mo: hot ? 1.2 : R.wind, ch: hot ? 1 : 0, z: 1.75 } });
};

// ---------------------------------------------------------------- the moves
ART.cloudeel.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av || !av.p) return; const id = a.id, T0 = a.t0, B = a.blows, E = B[B.length - 1], live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 31 + k * 13) & 127, n = ceN(a.actor);
  const light = (x, y, r, t0, life, al = 0.5) => V.lights.push({ x, y, r, col: [140, 200, 255], a: al * 0.5, t0, life }), shake = (t0, amp, len = 0.12) => { V.shake = { t0, amp, dir, len }; }, hit = (b, up = 20) => { const v = V.of(b.tgt || a.target); return v ? { x: v.x, y: v.u.y - up, fy: v.u.y, v } : null; };
  const G = () => ceRig(av.p), s = av.flip ? -1 : 1, w = P => ({ x: av.x + s * P.x, y: av.y + (av.lift || 0) + P.y }), forks = (c, L, R, o) => Fx.kind('ceForks', Object.assign({ x: c.x, y: c.y, R, t0: L, life: 0.3, seed: sd(L * 9) }, o)), drops = (c, L, m, o) => Fx.kind('ceDrops', Object.assign({ x: c.x, y: c.y, fy: c.fy + 3, n: m, t0: L, life: 0.6, seed: sd(L * 5) }, o)), tear = (x, y, L, R, o) => Fx.kind('ceTear', Object.assign({ x, y, R, t0: L, life: 0.8, seed: sd(L * 3 + x) }, o)), bolt = (A, Z, L, o) => Fx.kind('ceBolt', Object.assign({ A, B: Z, t0: L, life: 0.22, seed: sd(L * 11) }, o));
  // the charge on its way: it spits where it passes, and the whine goes up
  if (a.ceRun) { const R = a.ceRun; if (due('run', R.t0)) play('ceWhine', R.t0, { dur: R.L - R.t0 }); for (let i = 0; i < 20; i++) { const T = R.t0 + 0.08 + i * 0.13; if (T > R.L - 0.05) break; if (due('sp' + i, T) && av.p.bd >= 0) { const p = w(G().pt(av.p.bd)); if (p.y > CE_Y + 4) Fx.sparks({ x: p.x, y: p.y, dx: hash2(i, 1, 3) - 0.5, dy: -0.4, n: 4, speed: 70, t0: T, tones: CE_BOLT }); else play('ceRumble', T); } } }

  if (id === 'ceCoil') {
    if (due('hl', T0 + 0.74)) { const T = T0 + 0.74, x = w({ x: ceRig(av.p).D[0].x * 0.4 - 12 - 20 - (a.ceLoops - 1) * CE_STEP - 17, y: 0 }).x; play('ceDrag', T); shake(T + 0.1, 1.4, 0.2); for (let i = 0; i < 5; i++) tear(x + (i - 2) * 12, CE_Y + 4 + 4 * hash2(i, 2, 3), T + i * 0.03, 11 + 5 * hash2(i, 1, 3), { vy: 26 }); Fx.kind('ceDrops', { x, y: CE_Y + 20, w: 40, n: 26, v: 60, t0: T + 0.12, life: 0.8, fy: av.u.y, seed: 3 }); }
    B.forEach((b, i) => { const L = b.L, c = hit(b);
      if (c && live(i) && due('coilCharge' + i, L - 0.36)) {
        ceGlow({ t0: L - 0.36, t1: L, at(t) {
          const rig = G(), p = w(rig.bot(Math.min(rig.n - 1, i % Math.max(1, rig.n))));
          const k = 1 - (L - t) / 0.36;
          return { x: p.x, y: CE_Y - 14, r: 48 - 20 * k, a: 0.35 + 0.65 * k };
        } });
      }
      if (c && due('g' + i, L - 0.28)) { const q = w(G().bot(Math.min(G().n - 1, i % Math.max(1, G().n)))); play('ceSpit', L - 0.28, { i }); bolt(q, c, L - 0.05, { w: 1, life: 0.16, j: 20, forks: 0.3 }); Fx.kind('ceDrops', { x: q.x, y: q.y, n: 12, v: 150, a0: 150, a1: 220, t0: L - 0.28, life: 0.5, fy: c.fy + 2, seed: sd(i) }); light(q.x, q.y, 60, L - 0.1, 0.3, 0.4); } if (c && live(i) && due('h' + i, L)) { play('ceSnap', L, { i }); forks(c, L, 15, { n: 5 }); light(c.x, c.y, 60, L, 0.2, 0.4); shake(L, 0.8); } });
  }
  if (id === 'ceBite') {
    const L = B[0].L, c = hit(B[0], 24); if (due('op', L - 0.5)) play('ceHiss', L - 0.5);
    if (c && due('b', L - 0.06)) {  play('ceBiteS', L - 0.02); }
    if (c && live(0) && due('h', L)) { play('ceCrackS', L, { big: n }); forks(c, L, 26 + 8 * n, { n: 7 + n }); Fx.kind('ceForks', { x: c.x, y: c.fy, R: 30 + 8 * n, sq: 0.3, n: 8, t0: L + 0.05, life: 0.4, seed: 5 }); drops(c, L, 18, { v: 170 }); light(c.x, c.y, 110 + 20 * n, L, 0.4, 0.7); shake(L, 2.2 + n * 0.8, 0.22); }
  }
  if (id === 'ceHold' && B.length > 1) {
    const L0 = B[0].L, L1 = B[1].L, c = hit(B[0]); if (c && due('co', L0 - 0.36)) { for (const half of ['b', 'f']) Fx.kind('ceCoilFx', { V, tgt: B[0].tgt || a.target, half, floor: half === 'b', x: c.x, y: c.fy, L0, L1, t0: L0 - 0.36, life: L1 - L0 + 0.36 + 0.95 }); play('ceDrag', L0 - 0.34, { hi: true }); for (let i = 0; i < 4; i++) tear(c.x + 26 + i * 6, CE_Y + 4, L0 - 0.34 + i * 0.03, 10, { vy: 24 }); ceGlow({ t0: L0 - 0.7, t1: L0 - 0.3, at: T => ({ x: c.x + 34, y: CE_Y - 14, r: 34, a: 0.6 }) }); ceGlow({ t0: L1 - 0.42, t1: L1 - 0.16, at: T => ({ x: lerp(av.x - 20, c.x + 34, clamp((T - L1 + 0.42) / 0.24, 0, 1)), y: CE_Y - 14, r: 44 }) }); }
    if (c && live(0) && due('h0', L0)) { play('ceWrap', L0); drops(c, L0, 10); Fx.dust({ x: c.x, y: c.fy, dir, n: 4, t0: L0 }); shake(L0, 1.3); }
    if (c && live(1) && due('h1', L1)) { play('ceCrackS', L1, { big: n }); play('ceWrap', L1, { hi: true }); forks(c, L1, 24 + 7 * n, { n: 8 }); drops(c, L1, 24, { v: 160, a0: -200, a1: 20 }); light(c.x, c.y, 120, L1, 0.5, 0.65); shake(L1, 2.6 + n * 0.5, 0.26); }
  }
  if (id === 'ceDive') {
    const L = B[0].L, c = hit(B[0], 26); if (due('up', T0 + 0.7)) { play('ceDrag', T0 + 0.7, { hi: true }); const h = w(G().H); for (let i = 0; i < 4; i++) tear(h.x - 8 + i * 8, CE_Y + 2, T0 + 0.72 + i * 0.04, 11, { vy: -6 }); }
    if (c && due('gl', T0 + 1)) { const x0 = av.x - 20, t0 = T0 + 1, t1 = L - 0.4; play('ceWhine', t0, { dur: L - t0, low: true }); ceGlow({ t0, t1: L - 0.1, at: T => ({ x: lerp(x0, c.x, smooth(clamp((T - t0) / (t1 - t0), 0, 1))) + 8 * Math.sin((T - t0) * 9) * (T < t1 ? 1 : 0), y: CE_Y - 8, r: T < t1 ? 40 : 40 + 26 * clamp((T - t1) / 0.3, 0, 1) }) }); }
    if (c && due('dn', L - 0.17)) { Fx.kind('ceDiveFx', { V, tgt: B[0].tgt || a.target, x: c.x, y: c.fy, L, t0: L - 0.17, life: 1.2 }); play('ceRoar', L - 0.17); for (let i = 0; i < 8; i++) tear(c.x - 28 + i * 8, CE_Y + 6, L - 0.14 + 0.01 * i, 12 + 5 * hash2(i, 1, 2), { vy: 70 * hash2(i, 2, 2), vx: (i - 3.5) * 9, life: 1 }); }
    if (c && live(0) && due('h', L)) { play('ceBiteS', L); play('ceCrackS', L, { big: 3 }); Fx.kind('ceCrack', { x: c.x, y: c.y - 8, R: 30, t0: L, life: 0.24, seed: 2 }); Fx.kind('ceForks', { x: c.x, y: c.fy, R: 52, sq: 0.32, n: 10, t0: L, life: 0.45, seed: 8 }); drops({ x: c.x, y: c.fy - 4, fy: c.fy + 5 }, L, 40, { v: 220, w: 26 }); Fx.dust({ x: c.x - 10, y: c.fy, dir: -1, n: 6, t0: L }); Fx.dust({ x: c.x + 10, y: c.fy, dir: 1, n: 6, t0: L }); light(c.x, c.y, 150, L, 0.45, 0.6); shake(L, 4.4, 0.32); }
  }
  if ((id === 'ceWhip' || id === 'ceLive') && B.length) {
    const lv = id === 'ceLive', c0 = hit(B[0]); if (c0 && due('tl', B[0].L - 0.75)) {
      const Q = B.map(b => { const c = hit(b, 16); return { t: b.L, x: c.x, y: c.y }; }), f = Q[0], l = Q[Q.length - 1], mx = Q.reduce((k, q) => k + q.x / Q.length, 0), K = [{ t: f.t - 0.76, x: f.x - 84, y: CE_Y - 40 }, { t: f.t - 0.42, x: f.x - 92, y: f.y - 34 }, { t: f.t - 0.2, x: f.x - 66, y: f.y + 2 }, ...Q, { t: l.t + 0.2, x: l.x + 66, y: l.y - 4 }, { t: l.t + 0.42, x: l.x + 96, y: l.y - 48 }, { t: l.t + 0.85, x: l.x + 70, y: CE_Y - 60 }]; const e = { K, mx, live: lv, t0: f.t - 0.75, life: l.t - f.t + 1.6 }; Fx.kind('ceTailFx', e); play('ceDrag', f.t - 0.72, { hi: true }); ceGlow({ t0: f.t - 1.1, t1: f.t - 0.6, at: () => ({ x: f.x - 78, y: CE_Y - 10, r: 40, a: lv ? 1 : 0.5 }) }); for (let i = 0; i < 4; i++) tear(f.x - 96 + i * 10, CE_Y + 2, f.t - 0.72 + i * 0.03, 11, { vy: 26 });
      Fx.kind('pgTrail', { at: T => { const p = ceTip(e, T), P = ceTailPath(e, T)[2]; return [{ x: P[0], y: P[1] }, p, { x: P[0], y: P[1] - 20 }]; }, t0: f.t - 0.3, T1: l.t + 0.25, tail: 0.16, life: l.t - f.t + 0.7, seed: 5, tones: lv ? ['#ffffff', '#bfe8ff', '#5aa8e8', '#2450a4', '#16244e', '#0a1226'] : ['#cfe6f0', '#8fb4c8', '#4f7c9c', '#2c4a64', '#16283c', '#0a1420'] }); }
    if (due('sw', B[0].L - 0.24)) play('ceTailGo', B[0].L - 0.24, { dur: E.L - B[0].L + 0.3 });
    B.forEach((b, i) => { const L = b.L, c = hit(b, 18); if (c && live(i) && due('h' + i, L)) { play('ceSlap', L, { i }); Fx.kind('ceDrops', { x: c.x, y: c.y, n: 20, v: 190, a0: -60, a1: 20, fy: c.fy + 3, t0: L, life: 0.6, seed: sd(i) }); Fx.kind('ceCrack', { x: c.x - 4, y: c.y, R: 13, t0: L, life: 0.16, seed: i }); if (lv) { play('ceSnap', L, { i }); forks(c, L, 26, { n: 7 }); light(c.x, c.y, 90, L, 0.3, 0.5); } shake(L, 2, 0.16); } });
  }
  if (id === 'ceRain' && B.length) {
    const R0 = T0 + 0.75, H = V.F.units.filter(u => u.side === 'hero' && !u.down), cx = H.reduce((k, u) => k + u.x / H.length, 0), cy = H.reduce((k, u) => k + u.y / H.length, 0);
    if (due('hm', R0)) { Fx.kind('ceWet', { x: cx, y: cy, rx: 84, ry: 52, t0: R0 + 0.4, life: E.L - R0 + 1.2 }); Fx.kind('ceRainFx', { x: cx, y: cy, rx: 84, ry: 52, t0: R0 + 0.2, life: E.L - R0 + 0.3 }); Fx.kind('ceHumps', { x: cx, t0: R0, life: 1.7 }); play('ceDrag', R0, { hi: true }); play('ceRainS', R0 + 0.2, { dur: E.L - R0 + 0.2 }); }
    B.forEach((b, i) => { const L = b.L, D = 0.42, c = hit(b); if (c && due('cr' + i, L - D)) { const h = w(G().mouth), g = { x: h.x, y: lerp(av.u.y, c.fy, 0.3) }, P = [g]; for (let j = 1; j < 9; j++) P.push({ x: lerp(g.x, c.x, j / 9) + (hash2(j, i, 4) - 0.5) * 14, y: lerp(g.y, c.fy, j / 9) + (hash2(j, i, 6) - 0.5) * 13 }); P.push({ x: c.x, y: c.fy }); bolt(h, g, L - D, { life: 0.2, w: 2 }); play('ceSpit', L - D, { i }); Fx.kind('ceCrawl', { P, D: D - 0.02, t0: L - D, life: D + 0.3, seed: sd(i) }); light(g.x, g.y, 80, L - D, 0.3, 0.4); } if (c && live(i) && due('h' + i, L)) { play('ceCrackS', L, { big: 1 }); bolt({ x: c.x, y: c.fy }, { x: c.x + 4, y: c.fy - 62 }, L, { w: 3, life: 0.26 }); Fx.kind('ceForks', { x: c.x, y: c.fy, R: 30, sq: 0.35, n: 8, t0: L, life: 0.35, seed: sd(i) }); drops({ x: c.x, y: c.fy - 2, fy: c.fy + 4 }, L, 18, { v: 190, w: 14 }); light(c.x, c.y, 100, L, 0.35, 0.55); shake(L, 2, 0.16); } });
  }
  if (id === 'ceLash') B.forEach((b, i) => { const L = b.L, c = hit(b, i ? 28 : 18); if (c && due('l' + i, L - 0.17)) { Fx.kind('ceLashFx', { V, act: a, x: c.x, y: c.y, D: 0.17, up: i ? 1 : -1, t0: L - 0.17, life: 0.6 }); play('ceWhisk', L - 0.12, { i }); } if (c && live(i) && due('h' + i, L)) { play('ceSnap', L, { i, hi: true }); Fx.kind('ceCrack', { x: c.x, y: c.y, R: 17, t0: L, life: 0.2, seed: i + 1 }); forks(c, L + 0.02, 18, { n: 5 }); light(c.x, c.y, 70, L, 0.22, 0.45); shake(L, 1.4); } });
  if (id === 'ceDis' && B.length) {
    if (due('ch', T0 + 0.75)) { play('ceWhine', T0 + 0.75, { dur: B[0].L - T0 - 0.75, all: true }); } for (let i = 0; i < 9; i++) { const T = T0 + 0.9 + i * 0.12; if (T < B[0].L - 0.05 && due('ar' + i, T)) { const g = G(), p = w(g.bot(i % g.n)), q = w(g.bot((i + 1) % g.n)); bolt(p, q, T, { w: 1, life: 0.13, j: 24, forks: 0.4 }); } }
    ceDisGlow(this, V, a, av, B, due);
    B.forEach((b, i) => { const L = b.L, c = hit(b); if (c && due('b' + i, L - 0.04)) { const g = G(), p = w(g.bot(i % g.n)); bolt(p, c, L - 0.04, { w: 4, life: 0.34, j: 26, run: 0.04 }); light(p.x, p.y, 100, L - 0.04, 0.4, 0.5); } if (c && live(i) && due('h' + i, L)) { play('ceCrackS', L, { big: 3 }); forks(c, L, 36, { n: 9 }); Fx.kind('ceForks', { x: c.x, y: c.fy, R: 42, sq: 0.3, n: 8, t0: L + 0.04, life: 0.45, seed: sd(i) }); drops(c, L, 14, { v: 160 }); light(c.x, c.y, 130, L, 0.4, 0.65); shake(L, 3.2, 0.22); } }); if (due('rt', E.L + 0.42)) play('ceDrag', E.L + 0.42);
  }
  if (id === 'ceLong' && B.length > 3) {
    const K = B.slice(0, 3), Lz = E.L, c = hit(E, 26);
    if (due('go', T0 + 0.85)) { const W = ceWay(), sAt = x => { let k = 0, d = 1e9; W.forEach((p, i) => { if (p.y < 80 && Math.abs(p.x - x) < d) { d = Math.abs(p.x - x); k = i; } }); return W[k]; }, lamp = { x: -999, y: 0, lift: 0 }; a.ceK = K.map(b => { const h = hit(b), p = sAt(h.x); return { t: b.L, s: p.s, p: { x: p.x, y: p.y + 8 } }; }); const o = { ceTop: 1, V, a, K: a.ceK, Lz, tgt: E.tgt, x: c ? c.x : 0, y: c ? c.y : 0, lamp, t0: T0 + 0.85, life: Lz - T0 + 0.7 }; Fx.kind('ceWayFx', o); V.lights.push({ follow: lamp, dx: 0, x: 0, y: 0, r: 130, col: [140, 200, 255], a: 0.45, t0: T0 + 1.9, life: 1e3, ceLong: a }); play('ceLongIn', T0 + 0.85); }
    if (due('wh', K[0].L - 0.9)) play('ceWhine', K[0].L - 0.9, { dur: Lz - K[0].L + 0.65, long: true });
    K.forEach((b, i) => { const L = b.L, h = hit(b); if (h && a.ceK && due('f' + i, L - 0.05)) { bolt(a.ceK[i].p, { x: h.x, y: h.fy - 8 }, L - 0.05, { ceTop: 1, w: 4 + i, life: 0.4, j: 34, run: 0.05 }); light(a.ceK[i].p.x, 30, 130, L - 0.05, 0.4, 0.5); } if (h && live(i) && due('h' + i, L)) { play('ceCrackS', L, { big: 2 + i }); forks(h, L, 34, { n: 9 }); Fx.kind('ceForks', { x: h.x, y: h.fy, R: 46, sq: 0.3, n: 9, t0: L + 0.03, life: 0.45, seed: sd(i) }); drops(h, L, 16, { v: 170 }); light(h.x, h.y, 140, L, 0.4, 0.65); shake(L, 3 + i * 0.6, 0.22); } });
    if (due('ro', Lz - 0.8)) play('ceRoar', Lz - 0.8, { long: true }); if (due('lg', Lz - 0.24)) play('ceTailGo', Lz - 0.24, { dur: 0.3 });
    if (c && due('hz', Lz)) { play('ceBiteS', Lz, { big: true }); play('ceThunder', Lz); for (let i = 0; i < 3; i++) bolt({ x: c.x + (i - 1) * 18, y: c.y - 26 }, { x: c.x + (i - 1) * 150, y: 30 }, Lz + 0.03 + i * 0.05, { ceTop: 1, w: 3, life: 0.45, j: 40, seed: 20 + i }); Fx.kind('ceCrack', { x: c.x, y: c.y, R: 62, t0: Lz, life: 0.3, seed: 1 }); forks(c, Lz + 0.05, 66, { n: 8, life: 0.5, sq: 0.8 }); Fx.kind('ceForks', { x: c.x, y: c.fy, R: 110, sq: 0.3, n: 14, t0: Lz + 0.02, life: 0.7, seed: 3 }); drops({ x: c.x, y: c.fy - 6, fy: c.fy + 6 }, Lz, 60, { v: 260, w: 40, life: 0.9 }); light(c.x, c.y, 300, Lz, 0.8, 0.6); shake(Lz, 6, 0.45); }
    if (due('cl', Lz + 1.4)) { V.lights = V.lights.filter(l => l.ceLong !== a); play('ceDrag', Lz + 1.5); }
  }
};
function ceDisGlow(A, V, a, av, B, due) { if (due('gw', a.t0 + 0.8)) ceGlow({ t0: a.t0 + 0.8, t1: B[B.length - 1].L + 0.3, at: T => ({ x: av.x + 60, y: CE_Y - 10, r: 70 + 22 * Math.sin(T * 30), a: 0.6 * clamp((T - a.t0 - 0.8) / 0.8, 0, 1) }) }); }
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e); if (e.type !== 'ceDrop' && e.type !== 'ceHalfway') return r; const t = e.t == null ? this.F.t : e.t, v = this.of(e.unit); if (!v) return r;
    if (e.type === 'ceDrop') Sfx.play('ceDrag', 0); else { Sfx.play('ceCrackS', 0.05, { big: 3 }); Fx.kind('ceForks', { x: v.x + 30, y: v.y - 90, R: 70, n: 12, t0: t + 0.05, life: 0.5, seed: 6 }); this.lights.push({ x: v.x + 30, y: v.y - 90, r: 200, col: [140, 200, 255], a: 0.5, t0: t, life: 0.6 }); }
    return r;
  };
  const win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1))), is = a => a.id === 'ceLong' && a.blows.length > 3, EL = a => a.blows[a.blows.length - 1].L - a.t0, R0 = View.rate0, A = ART.cloudeel;
  A.cineCam = function (V, a, t, c) { if (!is(a) || Settings.motion === 'reduced') return null; const s = t - a.t0, k = win(s, 0.4, EL(a) + 1, 0.8, 0.8); return k <= 0 ? null : { x: lerp(c.x, 320, k), y: lerp(c.y, 180, k), z: lerp(c.z, 1, k) }; };
  A.cineDark = function (V, a, t) { if (!is(a)) return 0; const s = t - a.t0; return 0.42 * win(s, 0.6, EL(a) + 0.1, 0.8, 0.5); };
  View.rate0 = function (t) { const r = R0.call(this, t), a = this.F && this.F.act; if (!a || !is(a) || Settings.motion === 'reduced') return r; const s = t - a.t0, L = EL(a); return r * lerp(1, 0.35, win(s, L + 0.01, L + 0.15, 0.02, 0.16)); };
}

// ---------------------------------------------------------------- how it comes, and how it falls
// The cloud lights up. A loop of it slides down out of it, and only then the head, which looks at them a while before it opens its jaws.
ARRIVE.cloudeel = {
  len: 3, keys: [[0, 'ceHid', 0], [0.35, 'ceHid', 0], [1.0, 'ceLoop', 0.6, 'out'], [1.2, 'ceLoop', 0], [1.75, 'ceLook', 0.55, 'out'], [2.1, 'ceLook', 0], [2.3, 'ceCry', 0.18, 'in'], [2.62, 'ceCry', 0], [3, 'idle', 0.38]],
  at() { return { dx: 0 }; },
  cues: [[0.05, (V, v, t) => { Sfx.play('ceRumble'); ceGlow({ t0: t, t1: t + 1, at: T => ({ x: lerp(640, v.u.x + 20, smooth(clamp((T - t) / 0.8, 0, 1))), y: CE_Y - 10, r: 54 }) }); }], [0.42, (V, v, t) => { Sfx.play('ceDrag'); for (let i = 0; i < 5; i++) Fx.kind('ceTear', { x: v.u.x + 20 + i * 12, y: CE_Y + 4, R: 12, vy: 24, t0: t + i * 0.04, life: 0.9, seed: i + 2 }); }], [1.25, () => Sfx.play('ceDrag', 0, { hi: true })], [2.2, (V, v, t) => { Sfx.play('ceRoar'); V.shake = { t0: t + 0.1, amp: 2, dir: 1, len: 0.3 }; }]],
};
// It throws its head back, sags, and then all of it comes down out of the cloud at once, coil on coil, into the wet. The light runs back to
// its tail and goes out, and the cloud opens.
FALL.cloudeel = {
  len: 3, lie: 0.2, keys: [[0, 'ceFlJolt', 0.12, 'out'], [0.3, 'ceFlJolt', 0], [0.85, 'ceFlSag', 0.5], [1.2, 'ceFlDown', 0.3, 'in'], [1.6, 'ceFlLie', 0.35, 'out']],
  cues: [[0.04, (V, v, t) => { Sfx.play('ceRoar', 0, { long: true }); Fx.kind('ceForks', { x: v.u.x - 20, y: v.u.y - 96, R: 60, n: 12, t0: t, life: 0.5, seed: 4 }); }], [0.9, () => Sfx.play('ceDrag')],
    [1.18, (V, v, t) => { Sfx.play('ceThud'); V.shake = { t0: t, amp: 4.5, dir: 1, len: 0.4 }; for (let i = 0; i < 6; i++) { const x = v.u.x - 46 + i * 34; Fx.kind('ceDrops', { x, y: v.u.y - 2, n: 16, v: 170, w: 20, fy: v.u.y + 4, t0: t + i * 0.035, life: 0.7, seed: i }); Fx.dust({ x, y: v.u.y, dir: i % 2 ? 1 : -1, n: 4, t0: t + i * 0.035 }); } for (let i = 0; i < 8; i++) Fx.kind('ceTear', { x: v.u.x - 70 + i * 28, y: CE_Y + 6, R: 15, vy: 40, t0: t - 0.1, life: 1.2, seed: i + 5 }); }],
    [1.7, (V, v, t) => { Sfx.play('ceOut'); for (let i = 0; i < 7; i++) Fx.sparks({ x: v.u.x - 40 + i * 32, y: v.u.y - 18, dx: 0.3, dy: -0.8, n: 5, speed: 60, t0: t + i * 0.08, tones: CE_BOLT }); }]],
};

// ---------------------------------------------------------------- its icon
(function ceIcons() {
  if (typeof STATUS_ART === 'undefined') { if (typeof document !== 'undefined' && !ceIcons.n) { ceIcons.n = 1; document.addEventListener('DOMContentLoaded', ceIcons); } return; }
  STATUS_ART.ceLoops = { pal: { a: '#ffffff', b: '#8ad2ff', c: '#3d6a94' }, rows: ['c.ccc.c.', 'c.c.c.c.', 'c.c.c.c.', 'c.c.c.b.', 'c.c.c.ab', 'ccc.cbab', '.....bb.'] };
})();

// ---------------------------------------------------------------- sounds: wet hide sliding, a whine that climbs, and the crack at the end of it
Object.assign(SOUNDS, {
  ceSlide(S, t) { S.noise(t, 0.5, { filter: 'lowpass', f0: 260, f1: 420, gain: 0.07, attack: 0.2 }); },
  ceRumble(S, t) { S.noise(t, 0.9, { filter: 'lowpass', f0: 170, f1: 60, gain: 0.2, attack: 0.15 }); S.thump(t + 0.08, { f0: 62, f1: 34, dur: 0.5, gain: 0.14 }); },
  ceDrag(S, t, o = {}) { const k = o.hi ? 1.35 : 1; S.noise(t, 0.6, { filter: 'bandpass', f0: 260 * k, f1: 760 * k, gain: 0.2, attack: 0.12 }); S.scrape(t + 0.06, { dur: 0.5, f0: 520 * k, f1: 240 * k, q: 1.2, gain: 0.07, flutter: 46 }); S.noise(t + 0.12, 0.5, { filter: 'lowpass', f0: 420, f1: 140, gain: 0.16, attack: 0.1 }); },
  ceWhine(S, t, o = {}) { const d = o.dur || 1, f = o.low ? 0.6 : 1; S.tone(t, d, { type: 'sawtooth', f0: 110 * f, f1: 880 * f, gain: 0.035, attack: d * 0.5 }); S.tone(t, d, { type: 'sine', f0: 220 * f, f1: 1760 * f, gain: 0.07, attack: d * 0.6 }); if (o.all) S.tone(t, d, { type: 'square', f0: 60, f1: 120, gain: 0.04, attack: d * 0.5 }); S.noise(t, d, { filter: 'highpass', f0: 2600, f1: 6800, gain: 0.04, attack: d * 0.7 }); },
  ceSpit(S, t, o = {}) { S.burst(t, { dur: 0.04, f: 2600 + 300 * (o.i || 0), q: 1, gain: 0.14 }); S.noise(t, 0.16, { filter: 'highpass', f0: 5200, f1: 2200, gain: 0.1, attack: 0.004 }); },
  ceSnap(S, t, o = {}) { const k = o.hi ? 1.3 : 1; S.burst(t, { dur: 0.025, f: 3100 * k, q: 0.9, gain: 0.26 }); S.noise(t, 0.12, { filter: 'highpass', f0: 6000, f1: 2400, gain: 0.14, attack: 0.002 }); S.thump(t, { f0: 180, f1: 80, dur: 0.1, gain: 0.16 }); },
  ceHiss(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 2200, f1: 3800, gain: 0.1, attack: 0.15 }); S.tone(t, 0.45, { type: 'sawtooth', f0: 72, f1: 96, gain: 0.04, attack: 0.2 }); },
  ceBiteS(S, t, o = {}) { const g = o.big ? 1.3 : 1; S.burst(t, { dur: 0.03, f: 1500, q: 1.6, gain: 0.3 * g }); S.burst(t + 0.02, { dur: 0.03, f: 900, q: 1.4, gain: 0.24 * g }); S.thump(t, { f0: 150, f1: 42, dur: 0.24, gain: 0.36 * g }); },
  ceCrackS(S, t, o = {}) { const b = o.big || 1; S.burst(t, { dur: 0.04, f: 2400, q: 0.6, gain: 0.3 }); S.noise(t, 0.2 + 0.06 * b, { filter: 'highpass', f0: 7000, f1: 1400, gain: 0.2, attack: 0.002 }); S.thump(t, { f0: 130, f1: 36, dur: 0.24 + 0.08 * b, gain: 0.26 + 0.06 * b }); S.noise(t + 0.05, 0.3 + 0.14 * b, { filter: 'lowpass', f0: 900, f1: 90, gain: 0.16, attack: 0.01 }); },
  ceWrap(S, t, o = {}) { S.noise(t, 0.26, { filter: 'lowpass', f0: 700, f1: 180, gain: 0.28, attack: 0.01 }); S.scrape(t, { dur: 0.24, f0: o.hi ? 420 : 300, f1: o.hi ? 700 : 190, q: 2, gain: 0.1, flutter: 60 }); S.thump(t, { f0: 110, f1: 50, dur: 0.2, gain: 0.24 }); },
  ceRoar(S, t, o = {}) { const d = o.long ? 1 : 0.6; S.tone(t, d, { type: 'sawtooth', f0: 210, f1: 74, gain: 0.12, attack: 0.03 }); S.tone(t, d, { type: 'square', f0: 106, f1: 52, gain: 0.07, attack: 0.04 }); S.noise(t, d, { filter: 'bandpass', f0: 1500, f1: 420, gain: 0.2, attack: 0.03 }); S.tone(t + 0.02, d * 0.8, { type: 'sine', f0: 1180, f1: 520, gain: 0.05, attack: 0.05 }); },
  ceTailGo(S, t, o = {}) { const d = o.dur || 0.8; S.swish(t, { dur: d, f0: 140, fp: 620, f1: 180, q: 0.7, gain: 0.3, peak: 0.45 }); S.noise(t, d, { filter: 'bandpass', f0: 500, f1: 900, gain: 0.08, attack: d * 0.3 }); },
  ceSlap(S, t, o = {}) { S.burst(t, { dur: 0.04, f: 820 + 60 * (o.i || 0), q: 0.7, gain: 0.3 }); S.thump(t, { f0: 170, f1: 52, dur: 0.2, gain: 0.34 }); S.noise(t, 0.22, { filter: 'lowpass', f0: 2600, f1: 400, gain: 0.18, attack: 0.003 }); },
  ceRainS(S, t, o = {}) { const d = o.dur || 2; S.noise(t, d, { filter: 'highpass', f0: 1800, f1: 2400, gain: 0.07, attack: 0.3 }); S.debris(t + 0.1, Math.round(d * 16), d, 1400, 3600, 0.014); },
  ceWhisk(S, t, o = {}) { S.swish(t, { dur: 0.16, f0: 700, fp: 3200 + 300 * (o.i || 0), f1: 1400, q: 1.4, gain: 0.18, peak: 0.75 }); },
  ceLongIn(S, t) { S.noise(t, 1.8, { filter: 'bandpass', f0: 180, f1: 620, gain: 0.22, attack: 0.5 }); S.tone(t, 1.8, { type: 'sawtooth', f0: 41, f1: 62, gain: 0.07, attack: 0.6 }); S.scrape(t + 0.2, { dur: 1.4, f0: 420, f1: 240, q: 1.1, gain: 0.06, flutter: 30 }); },
  ceThunder(S, t) { S.burst(t, { dur: 0.07, f: 1900, q: 0.5, gain: 0.4 }); S.thump(t, { f0: 110, f1: 24, dur: 0.9, gain: 0.6 }); S.noise(t, 0.5, { filter: 'highpass', f0: 7000, f1: 900, gain: 0.24, attack: 0.002 }); S.noise(t + 0.1, 1.8, { filter: 'lowpass', f0: 600, f1: 50, gain: 0.34, attack: 0.02 }); },
  ceThud(S, t) { S.thump(t, { f0: 90, f1: 28, dur: 0.5, gain: 0.5 }); for (let i = 0; i < 4; i++) S.thump(t + 0.06 + i * 0.07, { f0: 110 - i * 12, f1: 40, dur: 0.2, gain: 0.26 }); S.noise(t, 0.6, { filter: 'lowpass', f0: 1800, f1: 200, gain: 0.26, attack: 0.005 }); },
  ceOut(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 900, f1: 90, gain: 0.08, attack: 0.01 }); S.debris(t, 12, 0.7, 2000, 5200, 0.02); },
});
