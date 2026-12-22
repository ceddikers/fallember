'use strict';
// SELKA, THE MOON REAPER: the big effects (2026-12-19, the user: "make it cooler and more flashy/more vfx"). On top of
// reaper-fx.js, which loads first. Only the view: no damage, no timing. All of it comes off the scythe, the moon or the wheat:
//
//   the blade       a long wide trail with a hot edge, grains of light thrown off it, a glow that goes where it goes
//   mreField        a whole field of wheat made of light, out of the ground right across the stage; a cut takes the tops off it
//   mreGreat        the scythe's blade drawn again in moonlight, two or three times the size (Reap, Harvest Moon)
//   mreLine         one cut, the width of the stage
//   Harvest Moon    also cuts the moon in two (MR_MOON.split, reaper-fx.js mrpNight)
//
// Everything that lands on a fighter is drawn behind them (hitBehind, or on the floor), so whoever is hit stays clear to see.

const MRE_BLUE = ['#ffffff', '#b8d4ff', '#6c98e0', '#34508c'], MRE_GOLD = ['#fff4c0', '#e8bc50', '#a87c30', '#5c4420'];
// soft light, added on. c: 'r,g,b'
function mreGlow(q, x, y, r, c, a) {
  if (a <= 0.01 || r < 1) return; q.save(); q.globalAlpha = 1; q.globalCompositeOperation = 'lighter';
  const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.45, `rgba(${c},${a * 0.35})`); g.addColorStop(1, `rgba(${c},0)`); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.restore();
}
const MRE_B = '120,170,255', MRE_G = '255,200,100';
// a glint: four thin points
function mreStar(q, x, y, r, c0, c1) { for (let i = -r; i <= r; i++) { const k = 1 - Math.abs(i) / r, w = k > 0.75 ? 2 : 1, c = k > 0.45 ? c0 : c1; mrfPx(q, x + i, y - (w - 1) / 2, 1, w, c); mrfPx(q, x - (w - 1) / 2, y + i * 1.25, w, 1, c); } }
const mreOut = (dt, life, f) => 1 - smooth(clamp((dt - (life - f)) / f, 0, 1));

// ---------------------------------------------------------------- the field
// e: x0 where it starts growing from, gv how fast it spreads, cut (seconds in), cx and cv where the cut runs from and how fast,
// d the way the tops are thrown, dis when what stands turns to grains and goes up, C its colours, a how solid
let MRE_ST = null;
function mreStalks() {
  if (MRE_ST) return MRE_ST; const L = [];
  for (let r = 0; r < 10; r++) { const y = 219 + r * 13.4; for (let i = 0; i < 62; i++) { const H = j => hash2(i, r * 7 + j, 3301); L.push({ x: -20 + i * 11 + H(1) * 9 + (r % 2) * 5, y: y + H(2) * 10, h: (15 + r * 2.1) * (0.82 + 0.36 * H(3)), j: H(4), k: H(5) }); } }
  return (MRE_ST = L.sort((a, b) => a.y - b.y));
}
FX_KINDS.mreField = (q, e, u, dt, t) => {
  const C = e.C || MRE_BLUE, al = (e.a || 0.8) * mreOut(dt, e.life, 0.5), d = e.d || -1;
  for (const s of mreStalks()) {
    const g0 = (dt - Math.abs(s.x - e.x0) / (e.gv || 520) - s.j * 0.12) / 0.34; if (g0 <= 0) continue;
    const g = g0 >= 1 ? 1 : 1 - Math.pow(1 - g0, 3) * Math.cos(g0 * 6), H = s.h * clamp(g, 0.1, 1.25), sw = H * (0.12 * Math.sin(t * 2.3 + s.x * 0.045 + s.y * 0.05) + 0.1 * Math.sin(t * 5 + s.x * 0.11)) - d * 1.5;
    const c = e.cut == null ? -1 : dt - e.cut - Math.abs(s.x - e.cx) / (e.cv || 900) - (e.cvy ? Math.max(0, (s.y - e.cy) / e.cvy) : 0), m = e.dis == null ? -1 : dt - e.dis - s.j * 0.6;
    if (c < 0 && m < 0) {
      const h1 = Math.round(H * 0.55), h2 = Math.round(H * 0.4); q.globalAlpha = al * (g0 < 1 ? 1 : 0.8);
      mrfPx(q, s.x, s.y - h1, 1, h1, C[3]); mrfPx(q, s.x + sw * 0.45, s.y - h1 - h2, 1, h2, C[2]);
      // grass round its foot, a leaf, and a fat ear bowing the way the wind goes, its near side lit
      mrfPx(q, s.x + 4, s.y - H * 0.3, 1, Math.ceil(H * 0.3), C[3]); mrfPx(q, s.x - 3, s.y - H * 0.42, 1, Math.ceil(H * 0.42), C[3]); mrfPx(q, s.x + sw * 0.3 - d, s.y - h1, 2, 1, C[2]);
      const hx = s.x + sw, hy = s.y - H, hot = g0 < 1.25; mrfPx(q, hx - 1, hy - 2, 2, 4, C[hot ? 0 : 2]); mrfPx(q, hx - d, hy - 5, 2, 4, C[hot ? 0 : 1]); mrfPx(q, hx - d * 3, hy - 6, 2, 3, C[hot ? 0 : 1]); mrfPx(q, hx - d * 2, hy - 5, 1, 1, C[0]); mrfPx(q, hx - d * 5, hy - 6, 1, 1, C[2]);
    } else if (c >= 0) {
      q.globalAlpha = al * clamp(1.4 - c, 0, 0.8); mrfPx(q, s.x, s.y - H * 0.35, 1, Math.ceil(H * 0.35), C[c < 0.1 ? 1 : 3]);
      if (c > 1.1) continue; const vx = d * (30 + 90 * s.j), x = s.x + vx * c * (1 - 0.3 * c), y = s.y - H * 0.6 - (60 + 120 * s.k) * c + 170 * c * c; if (y > s.y) continue;
      const a = (s.k * 6 + c * (6 + 8 * s.j)), L = H * 0.42; q.globalAlpha = (e.a || 0.8) * (1 - c / 1.1);
      const ca = Math.cos(a), sa = Math.sin(a), cs = C[c < 0.12 ? 1 : 2]; if (s.k < 0.6) for (let z = 0; z < L; z += 1.7) mrfPx(q, x + ca * z, y + sa * z, 1, 1, cs); mrfPx(q, x + Math.cos(a) * L - 1, y + Math.sin(a) * L - 1, 3, 2, C[c > 0.08 && c < 0.25 ? 0 : 1]); mrfPx(q, x + Math.cos(a) * (L + 3) - 1, y + Math.sin(a) * (L + 3) - 1, 2, 2, C[1]);
    } else if (m < 1) { q.globalAlpha = (e.a || 0.8) * (1 - m); mrfPx(q, s.x + sw + 4 * Math.sin(m * 5 + s.x), s.y - H - 46 * m * (0.5 + s.k), 1, s.k > 0.6 ? 2 : 1, C[m < 0.4 ? 0 : 1]); }
  }
  q.globalAlpha = 1;
};
// the stage goes dark behind them, so what is lit is the blade and the wheat
FX_KINDS.mreDark = (q, e, u, dt) => { q.globalAlpha = (e.a || 0.45) * smooth(clamp(dt / (e.in || 0.4), 0, 1)) * mreOut(dt, e.life, e.out || 0.4); mrfPx(q, -400, -400, 1500, 1200, '#04051a'); q.globalAlpha = 1; };
// one cut, right across: a hair of light, open, shut. an: its slope in degrees
FX_KINDS.mreLine = (q, e, u, dt) => {
  const o = dt < 0.05 ? dt / 0.05 : Math.pow(clamp(1 - (dt - 0.05) / (e.life - 0.05), 0, 1), 2.2), tn = Math.tan((e.an || 0) * D2R), go = clamp(dt / 0.06, 0, 1), L = e.len || 460;
  for (let i = -L; i < L; i += 2) {
    const p = (i + L) / (2 * L); if ((e.d < 0 ? 1 - p : p) > go) continue; const k = Math.abs(i) / L, h = e.w * (1 - k * k) * o, y = e.y + i * tn; if (h < 0.25) continue;
    mrfPx(q, e.x + i, y - h - 1, 2, Math.ceil(h * 2 + 2), (e.C || MRE_BLUE)[e.keep ? 3 : 2]); if (e.keep && Math.hypot(e.x + i - e.keep.x, y - e.keep.y + 24) < 36) continue; mrfPx(q, e.x + i, y - h * 0.7, 2, Math.ceil(h * 1.4), (e.C || MRE_BLUE)[1]); mrfPx(q, e.x + i, y - h * 0.4, 2, Math.max(1, Math.round(h * 0.8)), '#ffffff');
  }
  q.save(); q.globalCompositeOperation = 'lighter'; for (let i = -L; i < L; i += 4) { const k = Math.abs(i) / L, y = e.y + i * tn; if (e.keep && Math.hypot(e.x + i - e.keep.x, y - e.keep.y + 24) < 44) continue; for (const [h, al] of [[26, 0.05], [17, 0.07], [9, 0.1]]) { const m = h * (1 - k * k) * Math.min(1, e.w / 8); q.globalAlpha = al * o; mrfPx(q, e.x + i, y - m, 4, m * 2, '#84b0f4'); } } q.restore();
  for (let i = 0; i < 60; i++) { const H = j => mrfH(i, j, 71), x = e.x + (H(1) - 0.5) * L * 1.5, s = dt * (0.8 + H(2)); if (s > 0.6) continue; mrfPx(q, x + (e.d || 1) * 60 * s, e.y + (x - e.x) * tn - 70 * s * (H(3) - 0.3) + 60 * s * s, H(4) < 0.3 ? 3 : 1, 1, (e.C || MRE_BLUE)[s < 0.25 ? 0 : 2]); }
};
// light drawn in to the blade while she is down low
FX_KINDS.mreSuck = (q, e, u, dt) => {
  const B = e.v.mrpB; if (!B) return; const c = B.mid, C = e.C || MRE_BLUE, k = clamp(dt / e.life, 0, 1);
  mreGlow(q, c.x, c.y, 30 + 46 * k, e.C === MRE_GOLD ? MRE_G : MRE_B, 0.14 + 0.36 * k);
  for (let i = 0; i < 46; i++) { const H = j => mrfH(i, j, 83), T = 0.34, s = ((dt + H(1) * T * 3) % (T * 3)) / T; if (s > 1 || dt - s * T < 0) continue; const a = H(2) * TAU, r = (1 - s * s) * (50 + 80 * H(3)), r2 = r + 4 + 12 * s, P = z => ({ x: c.x + Math.cos(a + z * 0.006) * z, y: c.y + Math.sin(a + z * 0.006) * z * 0.7 }); mrfLine(q, P(r2), P(r), 1, C[s > 0.7 ? 0 : s > 0.35 ? 1 : 2]); }
};
// her blade, made of light and grown to S times the size. It stands in for the one on the scythe (p.nb, reaper.js), so it starts and ends
// at that one's size and there is only ever one. It goes wherever the scythe goes. e.S, e.in (how long it takes to grow)
FX_KINDS.mreGreat = (q, e, u, dt, t) => {
  const B = e.v.mrpB; if (!B) return; const o = 1, S = lerp(1, e.S2 ? lerp(e.S, e.S2, smooth(clamp((t - e.at2) / 0.2, 0, 1)) * (1 - smooth(clamp((t - e.at3 + 0.4) / 0.3, 0, 1)))) : e.S, easeOut(clamp(dt / e.in, 0, 1)) * mreOut(dt, e.life, 0.2)), a = B.top, m = B.mid, z = B.tip, cx = 2 * m.x - (a.x + z.x) / 2, cy = 2 * m.y - (a.y + z.y) / 2, at = k => ({ x: a.x + S * ((1 - k) * (1 - k) * 0 + 2 * k * (1 - k) * (cx - a.x) + k * k * (z.x - a.x)), y: a.y + S * (2 * k * (1 - k) * (cy - a.y) + k * k * (z.y - a.y)) });
  const C = at(0.5); const hit = (e.hits || []).some(T => t > T - 0.05 && t < T + 0.3) ? 0.15 : 1; mreGlow(q, C.x, C.y, 26 * S, MRE_B, 0.3 * hit * clamp(S - 1, 0, 1));          // (its glow goes down while it is in somebody, or it hides them)
  // the inside of the curve is the cutting edge: white. The back fades out into blue
  const N = Math.round(34 * S), ix = (a.x + a.x + S * (z.x - a.x)) / 2 - C.x, iy = (a.y + a.y + S * (z.y - a.y)) / 2 - C.y, il = Math.hypot(ix, iy) || 1;
  for (let i = 0; i <= N; i++) {
    const k = i / N, p = at(k), w = 5.6 * S * (1 + 0.3 * clamp(2 - S, 0, 1)) * Math.pow(Math.sin(Math.PI * clamp(k * 0.8 + 0.2, 0, 1)), 0.8) * (e.W || 1);
    for (let j = 0; j < w; j++) { const f = j / w; q.globalAlpha = o * (f < 0.5 ? 0.95 : 0.8 - f * 0.6); mrfPx(q, p.x - ix / il * (j - w * 0.35), p.y - iy / il * (j - w * 0.35), 2, 2, MRM[f < 0.2 ? 0 : f < 0.45 ? 1 : f < 0.8 ? 2 : 3]); }
  }
  q.globalAlpha = 1;
  const g = dt - e.in; if (g > 0 && g < 0.4) { const p = at(0.97); mreStar(q, p.x, p.y, Math.round(16 * Math.sin(g / 0.4 * Math.PI)) + 1, '#ffffff', MRM[2]); }          // it is whole: a glint runs off its point
  for (let i = 0; i < 18; i++) { const H = j => mrfH(i, j, 97), s = (t * 0.9 + H(1)) % 1, p = at(H(2)); q.globalAlpha = o * (1 - s); mrfPx(q, p.x + (H(3) - 0.5) * 10, p.y + 26 * s, 1, 2, MRM[s < 0.4 ? 0 : 2]); } q.globalAlpha = 1;
};
// shoots of light springing up fanwise where seed or a blade went in, then letting go as grains
FX_KINDS.mreShoots = (q, e, u, dt) => {
  const n = e.n || 15, C = e.C || MRE_BLUE; mreGlow(q, e.x, e.y - 10, e.h * 1.1, e.C === MRE_GOLD ? MRE_G : MRE_B, 0.16 * Math.pow(1 - u, 2));
  for (let i = 0; i < n; i++) {
    const H = j => mrfH(i, j, e.seed), w = n > 1 ? i / (n - 1) * 2 - 1 : 0, g = easeOut(clamp((dt - 0.03 * H(1)) / 0.13, 0, 1)), f = clamp((dt - 0.22) / (e.life - 0.22), 0, 1), h = e.h * (1 - 0.45 * w * w) * (0.7 + 0.5 * H(2)), M = Math.round(h * g);
    for (let y = Math.round(h * f * 0.9); y < M; y++) { const k = y / h, x = e.x + w * (e.r * 1.35 + e.r * 1.1 * k * k); if (y < 3 && i % 2) continue; mrfPx(q, x, e.y - y, 1, 1, C[k > 0.8 || dt < 0.07 ? 0 : k > 0.45 ? 1 : 2]); }
    if (f < 1 && g > 0.6) { const x = e.x + w * e.r * 2.45; mrfPx(q, x - 1, e.y - M - 2 - 26 * f, 2, 3, C[0]); }
  }
};
// the seed she threw up over herself, carried round by her turning: it rides with her down the row and comes off a little at each one
FX_KINDS.mreSwirl = (q, e, u, dt) => {
  const v = e.v, o = mreOut(dt, e.life, 0.4);
  for (let i = 0; i < 64; i++) {
    const H = j => mrfH(i, j, 101), off = e.end * (0.35 + 0.75 * H(1)), up = clamp(dt / 0.45, 0, 1), k = smooth(clamp((dt - 0.35) / 0.5, 0, 1)), s = Math.max(0, dt - off), a = H(2) * TAU - dt * (5 + 6 * k), r = lerp(8, 22 + 30 * H(3), k) + 70 * s, h = lerp(34, 10 + 34 * H(4), k) + 46 * Math.sin(up * Math.PI) * H(5); if (s > 0.45) continue;
    const x = v.x + Math.cos(a) * r, y = Math.min(v.u.y + (v.y - v.u.y) + 3, v.y + Math.sin(a) * r * 0.3 - h + 130 * s * s); q.globalAlpha = o * (1 - s / 0.45) * (Math.sin(a) < 0 ? 0.6 : 1);
    mrfLine(q, { x: v.x + Math.cos(a + 0.22) * r, y: v.y + Math.sin(a + 0.22) * r * 0.3 - h + 130 * s * s }, { x, y }, 1, MRM[2]); mrfPx(q, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, MRM[i % 2]);
  }
  q.globalAlpha = 1;
};
// the line her blade leaves on the ground as she slides past them all
FX_KINDS.mreSkid = (q, e, u, dt) => {
  const now = e.t0 + dt, T1 = Math.min(now, e.t1), al = mreOut(dt, e.life, 0.5);
  for (let T = e.t0; T < T1; T += 0.006) { const p = mrpSpot(View, e.a, T), g = now - T, w = lerp(2, 0.6, clamp(g / 0.3, 0, 1)); q.globalAlpha = al * (g < 0.3 ? 0.9 : 0.45); for (const [x, m] of e.foot ? [[0, 0.7]] : [[e.d * 58, 1], [0, 0.4]]) { const W = Math.max(1, Math.round(w * m * 2)); mrfPx(q, p.x + x - W / 2, p.y + 2, W, 1, MRM[g < 0.06 ? 0 : g < 0.18 ? 1 : g < 0.5 ? 2 : 3]); } }
  for (let i = 0; i < 60; i++) { const H = j => mrfH(i, j, 107), T = lerp(e.t0, e.t1, i / 60), s = now - T; if (s < 0 || s > 0.5) continue; const p = mrpSpot(View, e.a, T); q.globalAlpha = 1 - s * 2; mrfPx(q, p.x + (H(4) < 0.5 && !e.foot ? e.d * 58 : 0) + (H(1) - 0.5) * 70 * s, p.y - (40 + 80 * H(2)) * s + 190 * s * s, H(3) < 0.3 ? 2 : 1, 1, i % 3 ? MRS[i % 2] : MRM[1]); }
  q.globalAlpha = 1;
};
// the Crescent: the moon she cuts stands up out of the ground, and two more go on up off it
FX_KINDS.mreMoons = (q, e, u, dt) => {
  const a = s => (e.d > 0 ? s : 180 - s); mreGlow(q, e.x, e.y - 60, 120, MRE_B, 0.2 * Math.pow(1 - u, 2));
  for (let i = 2; i >= 0; i--) {
    const s = dt - i * 0.07; if (s < 0) continue; const g = easeOut(clamp(s / 0.12, 0, 1)), f = clamp((s - 0.14) / 0.42, 0, 1); if (f >= 1) continue; const r = 66 + i * 14;
    mrfArc(q, { x: e.x - e.d * (22 - i * 12), y: e.y - r * 0.8 - i * 16 - 60 * f * f * (i + 0.4) }, r * 0.82, r, a(lerp(84, -108, f * f)), a(lerp(84, -108, g)), (17 - i * 5) * (1 - 0.7 * f), i ? [MRM[1], MRM[2], MRM[2], MRM[3]] : MRM, (i ? 0.7 : 1) * (1 - f * f));
  }
  for (let i = 0; i < 40; i++) { const H = j => mrfH(i, j, 41), s = dt - 0.02 - 0.1 * H(1); if (s < 0 || s > 0.6) continue; const x = e.x + e.d * (H(2) * 50 - 10) * (1 + s), y = e.y - 190 * s * (0.4 + H(3)) + 90 * s * s; mrfLine(q, { x, y: y + 5 * (1 - s) }, { x, y }, 1, MRM[s < 0.2 ? 0 : s < 0.4 ? 1 : 2]); }
};
// the Mill Wheel: three more blades of light on the one shaft, and the round of wind they cut
FX_KINDS.mreWheel = (q, e, u, dt) => {
  const B = e.v.mrpB; if (!B) return; const o = smooth(clamp(dt / 0.3, 0, 1)) * mreOut(dt, e.life, 0.25), c = B.grip, a0 = Math.atan2(B.mid.y - c.y, B.mid.x - c.x) / D2R, R = 50; mreGlow(q, c.x, c.y, 74, MRE_B, 0.24 * o);
  for (let i = 1; i < 4; i++) { const a = a0 + i * 90; q.globalAlpha = 0.6 * o; const p = r => ({ x: c.x + Math.cos(a * D2R) * r, y: c.y + Math.sin(a * D2R) * r }); mrfLine(q, p(8), p(R - 8), 1, MRM[3]); mrfArc(q, c, R, R, a - 62, a + 4, 9, MRM, 0.7 * o); }
  for (let i = 0; i < 9; i++) { const r = 22 + i * 4.4, a = a0 - 30 - mrfH(i, 1, 3) * 360, s = 40 + 50 * mrfH(i, 2, 3); mrfArc(q, c, r, r, a, a + s, 1.4, [MRM[i % 3 ? 2 : 0], MRM[2], MRM[2], MRM[3]], 0.7 * o); }
  for (let i = 0; i < 26; i++) { const H = j => mrfH(i, j, 53), s = (dt * 2.4 + H(1)) % 1, a = (a0 - 90 * H(2) * 4 - 40 * s) * D2R, r = R + 34 * s; q.globalAlpha = o * (1 - s); mrfPx(q, c.x + Math.cos(a) * r, Math.min(e.v.u.y + 2, c.y + Math.sin(a) * r), 2, 1, MRM[s < 0.4 ? 0 : 2]); }
  q.globalAlpha = 1;
};
// a cross of two long cuts and what flies off it
FX_KINDS.mreCross = (q, e, u, dt) => {
  mreGlow(q, e.x, e.y, 58, MRE_B, 0.2 * Math.pow(1 - u, 2));
  for (const [a, late] of [[e.an, 0], [e.an + 74, 0.045]]) FX_KINDS.mrpNick(q, { x: e.x, y: e.y, an: a, r: e.r, w: e.w, life: e.life - late }, u, Math.max(0, dt - late));
  for (let i = 0; i < 22; i++) { const H = j => mrfH(i, j, e.seed), a = H(1) * TAU, v = 70 + 170 * H(2), s = dt; if (s > 0.2 + 0.2 * H(3)) continue; const r = v * s * (1 - s), c = Math.cos(a), z = Math.sin(a) * 0.8; mrfLine(q, { x: e.x + c * (r + 10), y: e.y + z * (r + 10) }, { x: e.x + c * (r + 14 + 5 * H(4)), y: e.y + z * (r + 14 + 5 * H(4)) }, 1, MRM[s < 0.12 ? 0 : s < 0.22 ? 1 : 2]); }
};
// a column of light out of the ground. (2026-12-23) It stands behind the whole party (mreRear): up from Simon it went through Sophie
const mreRear = u => View.F.units.filter(h => h.side === 'hero' && !h.off).reduce((p, h) => (h.y < p.y ? h : p), u);
FX_KINDS.mrePillar = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.08, 0, 1)), f = clamp((dt - 0.1) / (e.life - 0.1), 0, 1), w = e.w * (1 - f) * (1 - f * 0.4), H = e.h * g, C = e.gold ? [MRG[0], MRG[1], MRG[2]] : [MRM[0], MRM[1], MRM[2]]; if (w < 0.5) return;
  q.save(); q.globalCompositeOperation = 'lighter'; for (const [m, a, c] of [[1.7, 0.16, C[2]], [1, 0.26, C[1]], [0.42, 0.5, C[0]]]) for (let y = 0; y < H; y += 4) { q.globalAlpha = a * (1 - y / H) * (1 - f * 0.5) * (y < 56 ? 0.22 : y < 72 ? 0.6 : 1); const ww = w * m * (1 + 0.12 * Math.sin(y * 0.2 + dt * 30)); mrfPx(q, e.x - ww, e.y - y - 4, ww * 2, 4, c); } q.restore();
  for (let i = 0; i < 26; i++) { const K = j => mrfH(i, j, e.seed), s = dt * (0.9 + K(1)); if (s > 1) continue; mrfPx(q, e.x + (K(2) - 0.5) * e.w * 3.2, e.y - 150 * s * (0.4 + K(3)), 1, K(4) < 0.4 ? 4 : 2, C[s < 0.5 ? 0 : 1]); }
};
// shafts of moonlight, down from the moon to the ground
FX_KINDS.mreBeams = (q, e, u, dt) => {
  const o = smooth(clamp(dt / 0.7, 0, 1)) * mreOut(dt, e.life, 0.8), M = MR_MOON; q.save(); q.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) { const a = -0.1 + (i - 3.5) * 0.21 + 0.04 * Math.sin(dt * 0.7 + i * 2), w = 9 + 15 * mrfH(i, 1, 7), y = 350, x = M.x + Math.tan(a) * (y - M.y) * 1.25, x0 = M.x + Math.tan(a) * M.r * 1.5, y0 = M.y + Math.sqrt(Math.max(0, M.r * M.r - (x0 - M.x) * (x0 - M.x))) + 2; q.globalAlpha = o * (0.07 + 0.05 * Math.sin(dt * 1.7 + i * 1.9)); q.fillStyle = '#f0c070'; q.beginPath(); q.moveTo(x0 - 4, y0); q.lineTo(x0 + 4, y0); q.lineTo(x + w * 1.5, y); q.lineTo(x - w * 1.5, y); q.fill(); }
  q.restore();
};
// grains of gold going up everywhere (up), or coming down everywhere after the harvest
FX_KINDS.mreGrain = (q, e, u, dt, t) => {
  const o = smooth(clamp(dt / 0.5, 0, 1)) * mreOut(dt, e.life, Math.min(1, e.life * 0.5));
  for (let i = 0; i < e.n; i++) { const H = j => mrfH(i, j, 61 + (e.up ? 0 : 9)), y1 = 222 + 125 * H(2), P = 2.4 + 2.6 * H(3), s = (dt / P + H(4)) % 1; if (!e.up && dt / P < s - 0.35) continue; const y = e.up ? y1 - 130 * s : lerp(-30, y1, s), x = H(1) * 660 - 10 + 10 * Math.sin(dt * (1 + H(5)) + i); q.globalAlpha = o * (e.up ? Math.sin(s * Math.PI) : Math.min(1, (1 - s) * 5)); mrfPx(q, x, y, 1, H(6) < 0.3 ? 2 : 1, MRG[(Math.floor(t * 5 + i) & 3) === 0 ? 0 : 1]); }
  q.globalAlpha = 1;
};
// the streaks she leaves going up
FX_KINDS.mreLeap = (q, e, u, dt) => {
  for (let i = 0; i < 26; i++) { const H = j => mrfH(i, j, 67), x = e.x + (H(1) - 0.5) * 34 + e.d * 30 * H(2), L = 30 + 80 * H(3), s = dt - 0.12 * H(4); if (s < 0) continue; const y = e.y - 330 * s, f = 1 - s / 0.5; if (f <= 0) continue; q.globalAlpha = f; for (let k = 0; k < L; k += 2) if (y + k < e.y) mrfPx(q, x, y + k, k < 8 ? 2 : 1, 2, MRM[k < L * 0.2 ? 0 : k < L * 0.5 ? 1 : 2]); }
  q.globalAlpha = 1; mreGlow(q, e.x, e.y - 8, 70, MRE_B, 0.5 * (1 - u));
};
// after Moonrise: the light she stands in
FX_KINDS.mreAura = (q, e, u, dt, t) => {
  const v = e.v; if (v.u.down) return; const x = v.x, y = v.y + (v.lift || 0), o = smooth(clamp(dt / 0.8, 0, 1)); mreGlow(q, x, y - 30, 46 + 3 * Math.sin(t * 2), MRE_G, 0.2 * o);
  for (let i = 0; i < 16; i++) { const H = j => mrfH(i, j, 77), s = (t * (0.5 + 0.4 * H(1)) + H(2)) % 1; q.globalAlpha = o * (1 - s); mrfPx(q, x + (H(3) - 0.5) * 44 + 4 * Math.sin(s * 6 + i), y - 66 * s, 1, 2, i % 3 ? MRG[1] : MRM[1]); } q.globalAlpha = 1;
};
for (const k of ['mreSkid', 'mreField', 'mreDark', 'mreLine', 'mreBeams']) FX_FLOOR.add(k);

// ---------------------------------------------------------------- the light off the blade, wherever it goes fast
const MRE_TRAIL = 0.17;
ART.reaper.drawOver = function (q, v, t) {
  const B = v.mrpB; if (!B) return; let H = v.mrpT; if (!H || (H.length && (H[H.length - 1].t > t || t - H[H.length - 1].t > 0.12))) H = v.mrpT = [];
  if (!H.length || H[H.length - 1].t < t) H.push(Object.assign({ t }, B)); while (H.length && t - H[0].t > 0.45) H.shift();
  const a = View.F && View.F.act; if (!a || a.actor !== v.u || (a.move.mrp === 'cast' && t < a.t0 + 0.9) || a.move.mrp === 'moon') return;
  const id = a.move.mrp, s0 = t - a.t0, L0 = a.blows[0] ? a.blows[0].L - a.t0 : 9, LZ = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 9, far = id === 'reap' && s0 > L0 - 0.3 && s0 < LZ + 0.3 ? 1.9 : id === 'harvest' && s0 > L0 - 0.4 && s0 < LZ + 0.35 ? (s0 < L0 + 0.14 ? 3 : 2) : 1, big = (A, k) => ({ x: A.top.x + far * (A[k].x - A.top.x), y: A.top.y + far * (A[k].y - A.top.y) });
  const pol = (g, p) => ({ a: Math.atan2(p.y - g.y, p.x - g.x), r: Math.hypot(p.x - g.x, p.y - g.y) }), low = Math.max(v.u.y, v.y) + 3;          // (the ground she is standing on, not only the ground at her own place)
  for (let i = 1; i < H.length; i++) {
    const A = H[i - 1], C = H[i], go = Math.hypot(C.mid.x - A.mid.x, C.mid.y - A.mid.y), V = Math.hypot(C.mid.x - C.grip.x - A.mid.x + A.grip.x, C.mid.y - C.grip.y - A.mid.y + A.grip.y) / Math.max(1e-3, C.t - A.t), old = t - C.t;
    if (a.done && C.t > a.t0 + LZ + 0.5) continue;          // (on her way home the scythe is only a scythe)
    // grains of light thrown off the point, falling
    if (V > 300) for (let n = 0; n < 3; n++) { const K = j => mrfH(Math.round(C.t * 60), n * 5 + j, 19), s = old / (0.25 + 0.2 * K(1)); if (s >= 1) continue; const dx = (C.tip.x - A.tip.x) / Math.max(1e-3, C.t - A.t), dy = (C.tip.y - A.tip.y) / Math.max(1e-3, C.t - A.t), m = 0.16 + 0.2 * K(2), x = C.tip.x + dx * m * old + (K(3) - 0.5) * 10, y = Math.min(low, C.tip.y + dy * m * old + 120 * old * old + (K(4) - 0.5) * 8); mrfLine(q, { x, y }, { x: x - dx * 0.008, y: Math.min(low, y - dy * 0.008) }, 1, MRM[s < 0.3 ? 0 : s < 0.6 ? 1 : 2]); }
    if (V < 380 || old > MRE_TRAIL || far > 2) continue;          // (the fall of Harvest Moon is the big blade's own: mreGreat, mrpFallCut)
    const cs = C.t - a.t0, L1 = a.blows[1] ? a.blows[1].L - a.t0 : 0; if ((id === 'sow' && cs > L0 + 0.1 && cs < L1 - 0.17) || (id === 'harvest' && a.blows[2] && cs > L1 + 0.12)) continue;          // (drawing it back for the next blow leaves no light: only the cuts do)
    const age = old / MRE_TRAIL, W = Math.round(Math.min(26, 11 + 5 * far) * (1 - age));
    const pts = ['mid', 'tip'].map(k => { const o = pol(A.grip, big(A, k)), w = pol(C.grip, big(C, k)); if (w.a - o.a > Math.PI) w.a -= TAU; if (w.a - o.a < -Math.PI) w.a += TAU; return [o, w]; }), N = clamp(Math.ceil(Math.max(...pts.map(([o, w]) => Math.hypot(Math.abs(w.a - o.a) * Math.max(o.r, w.r), w.r - o.r, go * 0.5)))), 2, 260);
    for (let n = 0; n <= N; n++) {
      const k = n / N, g = { x: lerp(A.grip.x, C.grip.x, k), y: lerp(A.grip.y, C.grip.y, k) }, P = pts.map(([o, w]) => { const an = lerp(o.a, w.a, k), r = lerp(o.r, w.r, k); return { x: g.x + Math.cos(an) * r, y: g.y + Math.sin(an) * r, r }; }).sort((x, y) => y.r - x.r);
      const dx = P[1].x - P[0].x, dy = P[1].y - P[0].y, D = Math.hypot(dx, dy) || 1;
      for (let j = 0; j < W; j++) { const f = j / W, py = P[0].y + dy / D * j; if (py > low) continue; q.globalAlpha = (1 - age * age) * (f < 0.35 ? 0.95 : 0.75 - 0.6 * f); mrfPx(q, P[0].x + dx / D * j, py, 1, 1, MRM[f < 0.14 && age < 0.6 ? 0 : f < 0.32 ? 1 : f < 0.65 ? 2 : 3]); }
    }
  }
  q.globalAlpha = 1; const Z = H[H.length - 2]; if (Z) { const V = Math.hypot(B.mid.x - Z.mid.x, B.mid.y - Z.mid.y) / Math.max(1e-3, t - Z.t); if (V > 250) mreGlow(q, B.mid.x, B.mid.y, 34, MRE_B, 0.25); }
};

// ---------------------------------------------------------------- when
{
  const fx0 = ART.reaper.actFx;
  ART.reaper.actFx = function (V, a, t, due, dir) {
    // (what lies under everything else goes in before the older effects do)
    const v = V.of(a.actor); if (!v) return; const id = a.move.mrp, T0 = a.t0, B = a.blows, L = B[0] ? B[0].L : 0, end = B.length ? B[B.length - 1].L : 0, tv = b => V.of(b.tgt || a.target), live = i => !(a.done && i >= a.bi), night = !!a.actor.mrpMoon;
    const play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o), light = (x, y, r, T, A, life, gold) => V.lights.push({ x, y, r, col: gold ? [255, 206, 120] : [160, 196, 255], a: A, t0: T, life });
    // (while the great blade is in somebody it is drawn just behind them, so they are never hidden by it)
    if (id === 'reap' || id === 'harvest') { const g = Fx.list.find(e => e.type === 'mreGreat' && e.v === v), b = B.find(b => b.tgt && t > b.L - 0.03 && t < b.L + 0.2); if (g) g.hitBehind = b ? b.tgt : v.u; }
    if (id === 'reap' && B[0] && live(0)) {
      if (due('eD', T0 + 0.5)) { const A = tv(B[0]), Z = tv(B[B.length - 1]), y0 = A ? A.u.y : a.target.y, y1 = Z ? Z.u.y : y0, vy = B.length > 1 ? (y1 - y0) / (end - L) || 90 : y0 > 290 ? -90 : 90; Fx.kind('mreDark', { a: night ? 0.3 : 0.5, in: 0.5, t0: T0 + 0.5, life: end - T0 + 0.35 }); Fx.kind('mreField', { x0: a.target.x - dir * 60, gv: 560, cut: L - T0 - 0.62, cx: a.target.x, cv: 1500, cy: y0 - Math.sign(vy) * 16, cvy: vy, d: dir, a: 0.8, t0: T0 + 0.62, life: end - T0 + 1.0 }); play('mrpRustle', T0 + 0.62, { d: 0.8 }); }
      if (due('eS', T0 + 0.95)) { Fx.kind('mreSuck', { v, t0: T0 + 0.95, life: L - T0 - 1.0 }); Fx.kind('mreGreat', { v, S: 1.9, hits: B.map(b => b.L), in: 0.5, t0: T0 + 1.0, life: end - T0 - 0.55, hitBehind: v.u }); }
      if (due('eL', L - 0.02)) { Fx.kind('mreSkid', { a, d: dir, t0: L - 0.12, t1: end + 0.45, life: end - L + 1.3 }); Fx.kind('mrpFlash', { a: 0.07, t0: L, life: 0.14 }); play('mreSky', L); light(320, 280, 320, L, 0.1, 0.3); }
    }
    if (id === 'harvest' && B[0] && live(0)) {
      if (due('eD', T0 + 0.25)) { Fx.kind('mreDark', { a: 0.34, in: 0.5, t0: T0 + 0.25, life: end - T0 + 0.6 }); Fx.kind('mreField', { C: MRE_GOLD, x0: v.u.x, gv: 620, cut: L - T0 - 0.3, cx: a.target.x, cv: 720, d: -dir, a: 0.85, t0: T0 + 0.3, life: L - T0 + 1.5 }); Fx.kind('mreBeams', { t0: T0 + 0.5, life: L - T0 + 0.9 }); Fx.kind('mreSuck', { v, t0: T0 + 0.3, life: 0.66 }); play('mrpRustle', T0 + 0.3, { d: 1 }); }
      if (due('eJ', T0 + 0.97)) Fx.kind('mreLeap', { x: v.u.x, y: v.u.y, d: dir, t0: T0 + 0.97, life: 0.65 });
      if (due('eG', T0 + 1.45)) { Fx.kind('mreGreat', { v, S: 3, hits: B.map(b => b.L), S2: 2, at2: L + 0.12, at3: B[2] ? B[2].L : 1e9, W: 1.15, in: 0.55, t0: T0 + 1.45, life: end - T0 - 1.05, hitBehind: v.u }); play('mrpHum', T0 + 1.45, { d: 0.7 }); play('mreGlint', T0 + 2.0); }
      if (due('eC', L - 0.02)) { MR_MOON.split = L; Fx.kind('mreLine', { x: (MR_MOON.x + a.target.x) / 2, y: (MR_MOON.y + a.target.y) / 2, an: Math.atan2(a.target.y - MR_MOON.y, a.target.x - MR_MOON.x) / D2R - 180, len: 300, w: 8, d: dir, keep: { x: a.target.x, y: a.target.y }, t0: L - 0.04, life: 0.5 }); play('mreSky', L, { big: 1 }); }
      B.forEach((b, i) => { const g = tv(b); if (g && live(i) && due('eP' + i, b.L)) { Fx.kind('mrePillar', { x: g.u.x, y: g.u.y + 2, w: i === 1 ? 15 : i ? 17 : 24, h: i === 1 ? 190 : 260, gold: true, seed: 31 + i, t0: b.L, life: 0.6, hitBehind: mreRear(g.u) }); light(g.u.x, g.u.y - 40, 150, b.L, 0.12, 0.35, true); } });
      if (B[2] && tv(B[2]) && live(2) && due('eZ', B[2].L)) { const g = tv(B[2]); Fx.kind('mreShoots', { x: g.u.x, y: g.u.y + 3, r: 34, n: 26, h: 64, C: MRE_GOLD, seed: 63, t0: B[2].L, life: 0.9, hitBehind: g.u }); play('mreSky', B[2].L, { big: 1 }); }
      if (due('eR', L + 0.1)) Fx.kind('mreGrain', { n: 120, t0: L + 0.1, life: 3.2 });
    }
    const r = fx0.call(this, V, a, t, due, dir);
    if (id === 'sow') B.forEach((b, i) => {
      const h = tv(b); if (!h || !live(i) || !due('e' + i, b.L)) return; const x = h.u.x, y = h.u.y;
      Fx.kind('mreLine', { x, y: y + 3, an: i ? -3 : 2, len: 120, w: 4, d: i ? -dir : dir, t0: b.L - 0.01, life: 0.34 });
      for (let k = 0; k < 5; k++) Fx.kind('mreShoots', { x: x + dir * (i ? 1 : -1) * (k * 20 - 44), y: y + 3, r: 3, n: 5, h: 22 + 9 * Math.sin((k + 1) / 6 * Math.PI), seed: 3 + k + i * 9, t0: b.L + k * 0.035, life: 0.5, hitBehind: h.u });
      Fx.kind('mreCross', { x, y: y - 24, an: dir > 0 ? (i ? -150 : 14) : i ? -30 : 166, r: 34, w: 5, seed: 5 + i, t0: b.L, life: 0.3, hitBehind: h.u });
    });
    if (id === 'cast') {
      if (due('eH', T0 + 0.1)) Fx.kind('mreHand', { v, dir, t0: T0 + 0.1, life: 0.54 });
      if (due('eC', T0 + 0.6)) Fx.kind('mreSwirl', { v, end: end - T0 - 0.5, t0: T0 + 0.6, life: end - T0 });
      B.forEach((b, i) => { const h = tv(b); if (!h || !live(i)) return;
        if (due('eB' + i, b.L)) { Fx.kind('mreShoots', { x: h.u.x, y: h.u.y + 2, r: 13, n: 19, h: 58, seed: 21 + i * 4, t0: b.L, life: 0.7, hitBehind: h.u }); Fx.kind('mrePillar', { x: h.u.x, y: h.u.y + 2, w: 10, h: 110, seed: 8 + i, t0: b.L, life: 0.36, hitBehind: mreRear(h.u) }); light(h.u.x, h.u.y - 20, 90, b.L, 0.24, 0.26); } });
    }
    if (id === 'rise' && B[0]) {
      const h = tv(B[0]); if (due('eS', T0 + 0.35)) Fx.kind('mreSuck', { v, t0: T0 + 0.35, life: 0.6 });
      if (h && live(0) && due('eM', L)) { Fx.kind('mreMoons', { x: h.u.x, y: h.u.y, d: dir, t0: L - 0.02, life: 0.75, hitBehind: h.u }); Fx.kind('mrePillar', { x: h.u.x + dir * 4, y: h.u.y + 2, w: 18, h: 230, seed: 6, t0: L, life: 0.42, hitBehind: mreRear(h.u) }); Fx.kind('mrpFlash', { a: 0.08, t0: L, life: 0.12 }); play('mreGlint', L + 0.06); }
    }
    if (id === 'mill') {
      if (due('eW', T0 + 0.55)) Fx.kind('mreWheel', { v, t0: T0 + 0.55, life: end - T0 - 0.15, hitBehind: v.u });
      B.forEach((b, i) => { const h = tv(b); if (h && live(i) && due('e' + i, b.L)) { Fx.kind('mreShoots', { x: h.u.x, y: h.u.y + 2, r: 11, n: 13, h: 40, seed: 9 + i * 3, t0: b.L, life: 0.45, hitBehind: h.u }); light(h.u.x, h.u.y - 26, 90, b.L, 0.12, 0.2); } });
    }
    if (id === 'reap') B.forEach((b, i) => { const h = tv(b); if (h && live(i) && due('eX' + i, b.L)) { Fx.kind('mreShoots', { x: h.u.x, y: h.u.y + 2, r: 12, n: 17, h: 54, C: MRE_GOLD, seed: 41 + i * 4, t0: b.L, life: 0.6, hitBehind: h.u }); } });
    if (id === 'moon') {
      if (due('eS', T0 + 0.9)) Fx.kind('mreSuck', { v, C: MRE_GOLD, t0: T0 + 0.9, life: 1.2 });
      if (due('eB', T0 + 1.9)) { Fx.kind('mreBeams', { t0: T0 + 1.9, life: 2.6 }); Fx.kind('mreField', { C: MRE_GOLD, x0: MR_MOON.x, gv: 420, dis: 1.35, d: -dir, a: 0.85, t0: T0 + 2.14, life: 3.26 }); }
      if (due('eG', T0 + 2.05)) { Fx.kind('mreGreat', { v, S: 2.2, in: 0.4, t0: T0 + 2.05, life: 1.15, hitBehind: v.u }); play('mreGlint', T0 + 2.5); light(v.x, v.u.y - 50, 240, T0 + 2.14, 0.16, 0.9, true); }
      if (due('eN', T0 + 2.4)) { Fx.kind('mreGrain', { up: true, n: 46, t0: T0 + 2.4, life: 1e6 }); Fx.kind('mreAura', { v, t0: T0 + 2.4, life: 1e6, hitBehind: v.u }); }
    }
    return r;
  };
  // (a test fight that starts with the moon up has its grains and its light too)
  const up0 = View.update;
  View.update = function (t) { const F = this.F, B = F && this.mreSeen !== F && mrpOf(F); if (B) { this.mreSeen = F; const v = this.of(B); if (v && F.def && F.def.mrpMoon) { Fx.kind('mreGrain', { up: true, n: 46, t0: t - 2, life: 1e6 }); Fx.kind('mreAura', { v, t0: t - 2, life: 1e6, hitBehind: v.u }); } MR_MOON.split = MR_MOON.dark = MR_MOON.last = null; } return up0.apply(this, arguments); };
  // the cuts she makes before she has seen them
  const at = ART.reaper; at.mreCues = true;
  for (const [T, x] of [[0.36, 34], [1.31, 34]]) ARRIVE.reaper.cues.push([T, (V, v, t) => { Fx.kind('mreShoots', { x: v.x + x, y: v.y + 1, r: 10, n: 11, h: 30, seed: 4, t0: t, life: 0.6 }); }]);
  ARRIVE.reaper.cues.push([2.6, (V, v, t) => { Fx.kind('mreTip', { v, t0: t, life: 0.5 }); }]); ARRIVE.reaper.cues.sort((a, b) => a[0] - b[0]);
}
// the handful, shining between her fingers before it goes
FX_KINDS.mreHand = (q, e, u, dt) => { const x = e.v.x + e.dir * lerp(-9, 13, smooth(clamp((dt - 0.4) / 0.18, 0, 1))), y = e.v.u.y - lerp(22, 33, smooth(clamp((dt - 0.4) / 0.18, 0, 1))); mreGlow(q, x, y, 12 + 14 * u, MRE_B, 0.2 + 0.2 * u); for (let i = 0; i < 14; i++) { const H = j => mrfH(i, j, 29), s = (dt * 2.6 + H(1)) % 1, a = H(2) * TAU, r = 24 * (1 - s); mrfPx(q, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, MRM[s > 0.6 ? 0 : 2]); } if (u > 0.5) mreStar(q, x, y, Math.round(4 + 6 * u), '#ffffff', MRM[1]); };
FX_KINDS.mreTip = (q, e, u) => { const B = e.v.mrpB; if (B) { mreGlow(q, B.mid.x, B.mid.y, 34, MRE_B, 0.4 * Math.sin(u * Math.PI)); mreStar(q, B.mid.x, B.mid.y, 1 + Math.round(13 * Math.sin(u * Math.PI)), '#ffffff', MRM[2]); } };

// ---------------------------------------------------------------- the camera: back for the field, and it stays back long enough to see it fall
{
  const cam0 = ART.reaper.cineCam;
  ART.reaper.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced' || !a.blows[0] || (a.id !== 'mrpReap' && a.id !== 'mrpHarvest')) return cam0.call(this, V, a, t, c);
    const s = t - a.t0, L = a.blows[0].L - a.t0, LZ = a.blows[a.blows.length - 1].L - a.t0, hv = a.id === 'mrpHarvest', i = smooth(clamp((s - (hv ? 0.35 : 0.6)) / 0.6, 0, 1)), k = i * (hv ? lerp(1, 0.8, smooth(clamp((s - L + 0.16) / 0.16, 0, 1))) : 0.75) * (1 - smooth(clamp((s - LZ - 0.35) / 0.5, 0, 1)));
    return k <= 0 ? null : { x: lerp(c.x, hv ? 336 : 320, k), y: lerp(c.y, hv ? 178 : 214, k), z: lerp(c.z, 1.02, k) };
  };
}

Object.assign(SOUNDS, {
  // the cut that goes the whole way across: a steel ring stretched long, and air falling in behind it
  mreSky(S, t, o = {}) { const g = o.big ? 1.2 : 0.9; S.noise(t, 0.5, { filter: 'highpass', f0: 6800, f1: 1800, gain: 0.2 * g, attack: 0.001 }); for (const [m, a] of [[1, 0.05], [1.5, 0.035], [2.02, 0.03], [3.01, 0.016]]) S.tone(t, 1.3, { type: 'sine', f0: 880 * m, f1: 872 * m, gain: a * g, attack: 0.001 }); S.noise(t + 0.05, 0.7, { filter: 'bandpass', f0: 2600, f1: 300, q: 0.8, gain: 0.16 * g, attack: 0.03 }); },
  mreGlint(S, t) { for (const [w, f] of [[0, 2093], [0.05, 2637], [0.1, 3136]]) S.tone(t + w, 0.5, { type: 'sine', f0: f, f1: f, gain: 0.03, attack: 0.002 }); },
});

// ================================================================ the second layer (2026-12-19, the user: "okay add more cool effects and attacks")
//   mreScar    every cut of hers stays in the air a moment as a thin moon, then breaks into pieces. Double Back's first two wait for the third
//   mreLap     Round the Field: the line she runs round them, wheat coming up behind her, all of it let go as she jumps out
//   the black moon    MR_MOON.dark: it goes dark with a bright rim while she runs (mrpNight asks mreEclipse)
//   afterimages when she is fast, and two red ribbons of light off her hair
FX_KINDS.mreScar = (q, e, u, dt, t) => {
  const b = e.t0 + dt - e.until, d = e.d, a = e.an, R = e.r, g = easeOut(clamp(dt / 0.06, 0, 1)), c = { x: e.x - Math.cos(a * D2R) * R * 0.7, y: e.y - Math.sin(a * D2R) * R * 0.7 }, C = e.gold ? [MRG[0], MRG[0], MRG[1], MRG[2]] : MRM;
  if (b < 0) {          // (it hums: a little wider and narrower, and a light running along it)
    const w = e.w * (0.75 + 0.12 * Math.sin(dt * 34)) * (dt < 0.1 ? 1.4 - 4 * dt : 1); mrfArc(q, c, R, R, a - 64 * d * g, a + 64 * d * g, w, C, 0.9); mreGlow(q, e.x, e.y, R * 0.9, e.gold ? MRE_G : MRE_B, 0.12);
    const k = (dt * 2.2) % 1, z = (a + (k * 2 - 1) * 56 * d) * D2R; if (dt > 0.12) mreStar(q, c.x + Math.cos(z) * R, c.y + Math.sin(z) * R, 4, '#ffffff', C[2]); return;
  }
  const n = e.big ? 34 : 18; for (let i = 0; i < n; i++) {
    const H = j => mrfH(i, j, e.seed), L = 0.28 + 0.3 * H(1); if (b > L) continue; const k = b / L, z = (a + (i / (n - 1) * 2 - 1) * 62 * d) * D2R, v = (e.big ? 90 : 44) * (0.4 + H(2)), x = c.x + Math.cos(z) * (R + v * k * (1 - 0.4 * k)) + d * 10 * k * H(3), y = c.y + Math.sin(z) * (R + v * k * (1 - 0.4 * k)) + 60 * k * k * H(4), s = (5 + 5 * H(5)) * (1 - k), r = z + (H(6) - 0.5) * 7 * k + 1.57;
    mrfLine(q, { x: x - Math.cos(r) * s, y: y - Math.sin(r) * s }, { x: x + Math.cos(r) * s, y: y + Math.sin(r) * s }, i % 3 || k > 0.5 ? 1 : 2, C[k < 0.25 ? 0 : k < 0.6 ? 1 : 2]);
  }
};
// the lap, off her own path (so it is whole whatever the frame rate). e.go: when it is let go
FX_KINDS.mreLap = (q, e, u, dt, t) => {
  let P = e.P; if (!P) { P = e.P = []; let o = null; for (let T = e.t0; T < e.t1; T += 0.004) { const p = mrpSpot(View, e.a, T); if (!o || Math.hypot(p.x - o.x, (p.y - o.y) * 1.4) >= 5) { o = p; P.push({ x: p.x, y: p.y + 2, t: T, s: P.length }); } } }
  for (let i = 0; i < P.length; i++) {
    const p = P[i], H = j => mrfH(p.s, j, 151), a = t - p.t; if (a < 0) break; const o = t - e.go - H(1) * 0.1; if (o > 0.9) continue;
    if (o < 0) { const w = a < 0.12 ? 4 : 2; q.globalAlpha = a < 0.4 ? 1 : 0.65; mrfPx(q, p.x - 3, p.y, 7, a < 0.12 ? 2 : 1, MRM[a < 0.1 ? 0 : a < 0.35 ? 1 : 2]); if (a < 0.12) mrfPx(q, p.x - 1, p.y - w / 2, 2, w, '#ffffff'); }
    for (let k = 0; k < 2; k++) {          // two stalks to a step, up as she leaves
      const g = clamp((a - 0.05 - 0.1 * H(k + 2)) / 0.26, 0, 1); if (g <= 0) continue; const x = p.x + (H(k + 4) - 0.5) * 12, y = p.y + (H(k + 6) - 0.5) * 6, h = (12 + 9 * H(k + 8)) * (1 - Math.pow(1 - g, 3) * Math.cos(g * 6)), sw = 2 * Math.sin(t * 3 + p.s * 0.5);
      if (o < 0) { q.globalAlpha = 0.95; mrfPx(q, x, y - h * 0.6, 1, Math.ceil(h * 0.6), MRM[3]); mrfPx(q, x + sw * 0.4, y - h, 1, Math.ceil(h * 0.45), MRM[2]); mrfPx(q, x + sw - 1, y - h - 4, 2, 5, MRM[a < 0.5 ? 0 : 1]); mrfPx(q, x + sw + 1, y - h - 3, 1, 3, MRM[2]); }
      else { const f = o / 0.9, up = (110 + 90 * H(k + 10)) * (1 - (1 - f) * (1 - f)), z = H(k + 12) * 6 + f * 8; q.globalAlpha = 1 - f; mrfLine(q, { x: x + (H(k + 14) - 0.5) * 30 * f - Math.cos(z) * 3, y: y - h - up * 0.6 - Math.sin(z) * 3 }, { x: x + (H(k + 14) - 0.5) * 30 * f + Math.cos(z) * 3, y: y - h - up * 0.6 + Math.sin(z) * 3 }, 1, f < 0.25 ? '#ffffff' : MRG[k + (f > 0.6 ? 1 : 0)]); if (f < 0.3) { q.globalAlpha = (1 - f / 0.3) * 0.5; mrfPx(q, x, y - 46 * (f / 0.3), 2, 46 * (f / 0.3), MRG[0]); } }
    }
  }
  q.globalAlpha = 1;
};
// her heel in the dirt as she turns: a fan of earth and light thrown out the way she was going
FX_KINDS.mreTurn = (q, e, u, dt) => {
  for (let i = 0; i < 30; i++) { const H = j => mrfH(i, j, e.seed), s = dt / (0.3 + 0.25 * H(1)); if (s > 1) continue; const v = 30 + 90 * H(2), x = e.x + e.d * (v * s * (1 - 0.35 * s) + 6 * H(3)), y = e.y + 2 - (46 * H(4)) * s * (1 - s) * 2.2 - 6 * H(5) * s; q.globalAlpha = 1 - s * s; mrfLine(q, { x: x - e.d * 6 * (1 - s), y: y + 1 }, { x, y }, 1, i % 3 ? MRM[s < 0.3 ? 0 : s < 0.6 ? 1 : 2] : MRS[i % 2]); }
  q.globalAlpha = 1;
};
// how dark the moon is at T: 0 its own colour, 1 black
function mreEclipse(T) { const D = MR_MOON.dark; return !D || T < D.t0 || T > D.t1 + 0.7 ? 0 : smooth(clamp((T - D.t0) / 0.7, 0, 1)) * (1 - smooth(clamp((T - D.t1) / 0.6, 0, 1))); }
function mreBlackMoon(q, x, y, k, T) {
  const r = MR_MOON.r, off = (1 - k) * r * 2.3;          // (the shadow comes across it from the left)
  q.save(); q.beginPath(); q.arc(x, y, r + 1, 0, TAU); q.clip(); q.fillStyle = '#04040e'; q.beginPath(); q.arc(x - off, y, r + 1, 0, TAU); q.fill(); q.restore();
  const z = clamp((k - 0.75) / 0.25, 0, 1); if (z <= 0) return;
  q.save(); q.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU + T * 0.05, L = (12 + 52 * Math.pow(flbNoise(i * 0.55 + 20, T * 1.3 + 9, 5), 2.2)) * z; for (let j = 0; j < L; j += 2) { q.globalAlpha = 0.55 * z * (1 - j / L); mrfPx(q, x + Math.cos(a) * (r + 1 + j), y + Math.sin(a) * (r + 1 + j), 2, 2, j < 3 ? MRM[1] : MRM[2]); } }
  q.restore(); q.globalAlpha = z; for (let i = 0; i < 300; i++) { const a = i / 300 * TAU; mrfPx(q, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, 1, '#ffffff'); }
  const b = 0.75 + 0.25 * Math.sin(T * 9); mreGlow(q, x + r * 0.71, y - r * 0.71, 34, MRE_B, 0.7 * z * b); mreStar(q, x + r * 0.71, y - r * 0.71, Math.round(13 * z * b), '#ffffff', MRM[1]); q.globalAlpha = 1;
}

// two red ribbons of light off her hair when she is fast
{
  const over0 = ART.reaper.drawOver;
  ART.reaper.drawOver = function (q, v, t) {
    let R = v.mreR; if (!R || (R.length && (R[R.length - 1].t > t || t - R[R.length - 1].t > 0.12))) R = v.mreR = []; const m = (v.p && v.p.fl < 0.5 ? -1 : 1) * View.dirOf(v.u), n0 = { t, m, x: v.x - m * 7, y: v.y + (v.lift || 0) - ((v.p && v.p.air) || 0) - 37 + ((v.p && v.p.drop) || 0) };
    if (!R.length || R[R.length - 1].t < t) R.push(n0); while (R.length && t - R[0].t > 0.26) R.shift();
    if (View.F && View.F.act && View.F.act.actor === v.u) for (let z = 0; z < 2; z++) for (let i = 1; i < R.length; i++) {
      const A = R[i - 1], B = R[i], V = Math.hypot(B.x - A.x, B.y - A.y) / Math.max(1e-3, B.t - A.t); if (V < 190 || A.m !== B.m) continue; const D = Math.hypot(B.x - A.x, B.y - A.y) || 1, ux = Math.abs(B.y - A.y) / D, uy = Math.abs(B.x - A.x) / D; if (ux > 0.6 && Math.abs(B.y - n0.y) < 20) continue;          // (they sway across the way she goes, and stay off her face as she drops)
      const k = (t - B.t) / 0.26, w = T => (2 + 5 * ((t - T) / 0.26)) * Math.sin(T * 26 + z * 2.4) + (z ? 5 : 0);
      q.globalAlpha = (1 - k) * 0.95 * clamp((V - 190) / 120, 0, 1); mrfLine(q, { x: A.x + w(A.t) * ux, y: A.y + w(A.t) * uy }, { x: B.x + w(B.t) * ux, y: B.y + w(B.t) * uy }, k < 0.45 ? 2 : 1, k < 0.2 ? '#ff9a8c' : k < 0.6 ? '#e83c4c' : '#8a1c2c');
    }
    q.globalAlpha = 1; return over0.apply(this, arguments);
  };
  // where she was a moment ago, in moon-blue. Her own, since on a path the place moves with the clock (mrpSpot)
  ART.reaper.ghosts = true; ART.reaper.ghostTint = '#4c78e0'; const gh0 = View.ghostsOf;
  View.ghostsOf = function (v, t) {
    if (!mrpIs(v.u)) return gh0.apply(this, arguments); const a = this.F && this.F.act; if (!a || a.actor !== v.u || a.move.ranged || !a.blows.length || v.u.down || Settings.motion === 'reduced') return [];
    const K = actionKeys(a), out = [], T0 = this.dispTime(a, t), at = T => { const p = Object.assign({}, poseAt(K, v.art.poses, v.art.rest, T)), s = a.move.path ? mrpSpot(this, a, T) : this.strikeAt(a), k = p.adv || 0; return { p, x: Math.round(lerp(v.u.x, s.x, k)), y: Math.round(lerp(v.u.y, s.y, k)) }; }, N = at(T0);
    for (let k = 1; k <= 3; k++) { const T = T0 - k * 0.04; if (T < a.t0 || T0 - T < 0.001) break; const g = at(T), D = Math.hypot(g.x - N.x, g.y - N.y, (g.p.air || 0) - (N.p.air || 0)); if (D < 9 * k) continue; g.p.nb = v.p ? v.p.nb : 0; g.p.flip = (g.p.fl || 0) > 0.5; g.p.tw = Math.floor(T * 12) / 12; g.k = k; out.push(g); }
    return out;
  };
}

// ---------------------------------------------------------------- when
{
  // the cut each blow leaves: [its slope (degrees, as if she faces right), how big]
  const SCAR = { sow: [[10, 30], [-40, 30]], cast: [[4, 28]], rise: [[-40, 46]], mill: [[-30, 34]], reap: [[4, 46]], harvest: [[-40, 60], [8, 50], [-40, 62]], double: [[14, 40], [14, 40], [-35, 50]], round: [[8, 30], [-38, 30]] };
  const fx1 = ART.reaper.actFx;
  ART.reaper.actFx = function (V, a, t, due, dir) {
    const v = V.of(a.actor); if (!v) return; const id = a.move.mrp, T0 = a.t0, B = a.blows, tv = b => V.of(b.tgt || a.target), live = i => !(a.done && i >= a.bi), L = B[0] ? B[0].L : 0, end = B.length ? B[B.length - 1].L : 0;
    const play = (k, T, o) => Sfx.play(k, Math.max(0, T - t), o), light = (x, y, r, T, A, life) => V.lights.push({ x, y, r, col: [160, 196, 255], a: A, t0: T, life }), shake = (t0, amp, len) => { V.shake = { t0, amp, dir: 0, len }; }, dust = (x, y, T, n, r, seed) => Fx.kind('mrpDust', { x, y, n, r, seed, t0: T, life: 0.4 + 0.03 * r }), n = a.mrpN || 0, back = i => (id === 'double' ? i === 1 : id === 'round' && i >= n);
    if (id === 'round' && B[0] && due('fD', T0 + 0.3)) { MR_MOON.dark = { t0: T0 + 0.3, t1: end + 0.45 }; Fx.kind('mreDark', { a: 0.42, in: 0.7, out: 0.6, t0: T0 + 0.3, life: end - T0 + 0.75 }); play('mreDim', T0 + 0.3); }
    const r = fx1.call(this, V, a, t, due, dir); if (!B[0]) return r;
    B.forEach((b, i) => {
      const h = tv(b); if (!h || !live(i) || !due('fS' + i, b.L)) return; const S = SCAR[id]; if (!S) return; const [an, sz] = S[i % S.length], d = back(i) ? -dir : dir, wait = id === 'double' && i < 2 && B[2] ? B[2].L - b.L : id === 'sow' && !i && B[1] ? B[1].L - b.L : id === 'round' ? 0.5 : 0.26, big = id === 'double';
      Fx.kind('mreScar', { x: h.u.x + d * 4, y: h.u.y - 25, an: d > 0 ? an : 180 - an, d, r: sz, w: 3 + sz * 0.09, gold: id === 'round' && i >= n, big, seed: 201 + i * 7, until: b.L + wait, t0: b.L, life: wait + 0.62, hitBehind: h.u }); if (wait > 0.4 || big) play('mreShatter', b.L + wait, { big });
    });
    if (id === 'double') {
      if (due('st', T0 + 0.1)) play('mrpDraw', T0 + 0.1); if (due('rn', T0 + 0.55)) { play('mrpStep', T0 + 0.55, { run: 1 }); dust(v.u.x, v.u.y, T0 + 0.55, 4, 8, 2); } if (due('sk', L - 0.3)) Fx.kind('mreSkid', { a, d: dir, foot: true, t0: L - 0.3, t1: (B[1] || B[0]).L + 0.42, life: end - L + 1.1 });
      B.forEach((b, i) => {
        const h = tv(b); if (!h || !live(i)) return; const x = h.u.x, y = h.u.y, d = back(i) ? -dir : dir; if (due('w' + i, b.L - 0.14)) play('mrpSwish', b.L - 0.14, { i, big: i === 2 });
        if (i < 2 && due('tn' + i, b.L + 0.34)) { Fx.kind('mreTurn', { x: x + d * (i ? 108 : 100), y: y + 3, d, seed: 5 + i, t0: b.L + 0.34, life: 0.6 }); dust(x + d * 106, y + 3, b.L + 0.34, 4, 8, i); play('mrpStep', b.L + 0.36, { run: 1 }); }
        if (!due('b' + i, b.L)) return; play('mrpCut', b.L, { i, big: i === 2 }); light(x, y - 24, i < 2 ? 80 : 190, b.L, i < 2 ? 0.2 : 0.14, 0.26); shake(b.L, i < 2 ? 4 : 10, i < 2 ? 0.12 : 0.32);
        if (i < 2) Fx.kind('mreLine', { x, y: y - 20, an: 0, len: 150, w: 3, d, keep: { x, y }, t0: b.L - 0.01, life: 0.26 });
        else { Fx.kind('mreCross', { x, y: y - 25, an: dir > 0 ? 40 : 140, r: 62, w: 7, seed: 9, t0: b.L, life: 0.4, hitBehind: h.u }); Fx.kind('mrePillar', { x, y: y + 2, w: 20, h: 250, seed: 14, t0: b.L, life: 0.5, hitBehind: mreRear(h.u) }); Fx.kind('mreShoots', { x, y: y + 2, r: 24, n: 23, h: 56, seed: 33, t0: b.L, life: 0.7, hitBehind: h.u }); Fx.kind('mrpTear', { x, y: y + 2, d: dir, seed: 7, t0: b.L, life: 1.6 }); dust(x, y + 5, b.L, 7, 9, 4); play('mreSky', b.L); play('mreGlint', b.L + 0.05); }
      });
      if (B[2] && live(2) && due('jp', B[2].L - 0.5)) { play('mrpLeap', B[2].L - 0.5); dust(v.x, v.y + 1, B[2].L - 0.5, 5, 8, 8); }
    }
    if (id === 'round') {
      if (due('cl', T0 + 0.5)) play('mrpHum', T0 + 0.5, { d: 0.7 }); if (due('rn', T0 + 1.1)) { play('mrpStep', T0 + 1.1, { run: 1 }); dust(v.u.x, v.u.y, T0 + 1.1, 5, 8, 2); } if (due('lp', L - 0.5)) { Fx.kind('mreLap', { a, t1: end + 0.3, go: end + 0.45, t0: L - 0.5, life: end - L + 1.95 }); play('mrpRustle', L - 0.2, { d: 2.4 }); }
      B.forEach((b, i) => { const h = tv(b); if (!h || !live(i)) return; const x = h.u.x, y = h.u.y, d = back(i) ? -dir : dir; if (due('w' + i, b.L - 0.13)) { play('mrpSwish', b.L - 0.13, { i }); play('mrpStep', b.L - 0.2, { run: 1 }); } if (!due('b' + i, b.L)) return;
        play('mrpCut', b.L, { i }); light(x, y - 22, 80, b.L, 0.18, 0.2); shake(b.L, 3, 0.12); Fx.kind('mreCross', { x, y: y - 24, an: d > 0 ? (i % 2 ? -40 : 14) : i % 2 ? 220 : 166, r: 30, w: 4, seed: 5 + i, t0: b.L, life: 0.28, hitBehind: h.u }); if (back(i)) { play('mrpSeed', b.L, { i }); Fx.kind('mreShoots', { x, y: y + 2, r: 12, n: 13, h: 34, C: MRE_GOLD, seed: 21 + i, t0: b.L, life: 0.55, hitBehind: h.u }); } });
      const Z = end + 0.45; if (a.done && due('go', Z)) { play('mrpLeap', Z - 0.04); play('mrpBell', Z); play('mreSky', Z); dust(v.x, v.y + 1, Z - 0.04, 6, 10, 5); Fx.kind('mreGrain', { n: 80, t0: Z, life: 2.4 }); light(a.target.x, a.target.y - 20, 200, Z, 0.18, 0.5); shake(Z, 5, 0.3); MR_MOON.pulse = Z + 0.15; }
      if (a.done && due('ld', end + 1.12)) { play('mrpStep', end + 1.12); dust(v.u.x, v.u.y + 1, end + 1.12, 6, 9, 6); Fx.kind('mreTurn', { x: v.u.x, y: v.u.y + 2, d: -dir, seed: 11, t0: end + 1.12, life: 0.6 }); }
    }
    return r;
  };
  // the camera stands back for the lap, and for Double Back's run out past them
  const cam1 = ART.reaper.cineCam;
  ART.reaper.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced' || !a.blows[0] || (a.id !== 'mrpDouble' && a.id !== 'mrpRound')) return cam1.call(this, V, a, t, c);
    const s = t - a.t0, LZ = a.blows[a.blows.length - 1].L - a.t0, rd = a.id === 'mrpRound', k = smooth(clamp((s - 0.3) / 0.7, 0, 1)) * (rd ? 0.9 : 0.6) * (1 - smooth(clamp((s - LZ - (rd ? 1 : 0.35)) / 0.5, 0, 1)));
    return k <= 0 ? null : { x: lerp(c.x, rd ? 318 : 290, k), y: lerp(c.y, rd ? 200 : 236, k), z: lerp(c.z, rd ? 1.02 : 1.2, k) };
  };
}
FX_FLOOR.add('mreLap');
Object.assign(SOUNDS, {
  // light breaking: a handful of small glass notes, falling
  mreShatter(S, t, o = {}) { const g = o.big ? 1.3 : 0.8; S.noise(t, 0.14, { filter: 'highpass', f0: 5200, f1: 8000, gain: 0.09 * g, attack: 0.001 }); for (let i = 0; i < 7; i++) S.tone(t + i * 0.022, 0.22, { type: 'triangle', f0: 3400 - i * 310 + (i % 2) * 420, f1: 3000 - i * 310, gain: 0.02 * g, attack: 0.001 }); },
  // the moon going out: a low breath in, and a hollow note under it
  mreDim(S, t) { S.noise(t, 1.2, { filter: 'lowpass', f0: 1400, f1: 120, gain: 0.2, attack: 0.5 }); for (const [f, g] of [[110, 0.07], [116.5, 0.05], [55, 0.08]]) S.tone(t + 0.1, 1.8, { type: 'sine', f0: f * 1.3, f1: f, gain: g, attack: 0.4 }); },
});

// ================================================================ MOON SCYTHE, her ultimate (2026-12-19, the user: "give her an ultimate move too")
// The moon itself is the weapon: she hooks it, it shakes, comes loose, is cut to a crescent on the way down and is the blade on
// her scythe until it breaks in the ground. Then its pieces go back up and are the moon again. MR_MOON.last: { a, hook, rip, back }
// (no lighter than the moon in the sky, but for its edge: any lighter and the bloom burns its face away)
const MRE_MOONC = ['#fff0c0', '#b89e70', '#96794e', '#62503c', '#382c30'], MRL = { hook: 1.36, rip: 2.22, pull: 2.62, fit: 2.82, hit: 8.35, back: 10.45 }, MRL_TOP = 7.5;
// where the moon is at T and how much of it: pulled about while the scythe is in it, gone, and back
function mreMoonAt(T) {
  const L = MR_MOON.last; if (!L || T < L.hook - 0.5 || T > L.back + 3) return { x: 0, y: 0, a: 1, z: 1 }; if (T >= L.rip) return { x: 0, y: 0, a: smooth(clamp((T - L.back) / 0.4, 0, 1)), z: 1 };
  const z = 1 + 0.85 * smooth(clamp((T - L.hook + 0.5) / 0.75, 0, 1)), ox = 18 * (z - 1); if (T < L.hook) return { x: ox, y: 0, a: 1, z };          // (z: it swells behind her as she comes up to it)
  const s = T - L.hook, p = smooth(clamp((s - 0.12) / 0.7, 0, 1)); return { z, x: ox + 9 * p + (1 + 2 * p) * Math.sin(T * 71) * (s < 0.1 || s > 0.3 ? 1 : 0.3), y: 8 * p + (1 + p) * Math.sin(T * 53), a: 1 };
}
// how big the moon blade is, s seconds into the move
// (it draws in while she is head over heels, and swells into each cut)
const MRL_S = [[2.82, 4.5], [2.98, 3.85], [3.1, 4], [4.38, 4], [4.58, 1.6], [5.1, 1.6], [5.28, 4], [5.5, 4], [5.7, 1.6], [6.2, 1.6], [6.42, 4], [7.62, 4], [7.76, 2.2], [8.1, 2.2], [8.28, 3.5]];
const mreMoonS = s => { const L = MRL_S; let i = 1; while (i < L.length - 1 && L[i][0] < s) i++; const k = smooth(clamp((s - L[i - 1][0]) / (L[i][0] - L[i - 1][0]), 0, 1)); return lerp(L[i - 1][1], L[i][1], k) * (1 + 0.02 * Math.sin(s * 20)); };
// the crescent at her scythe's end, S times the size: points from the shaft to the tip
function mreMoonCurve(B, S, n) { const a = B.top, m = B.mid, z = B.tip, cx = 2 * m.x - (a.x + z.x) / 2, cy = 2 * m.y - (a.y + z.y) / 2, P = []; for (let i = 0; i <= n; i++) { const k = i / n; P.push({ x: a.x + S * (2 * k * (1 - k) * (cx - a.x) + k * k * (z.x - a.x)), y: a.y + S * (2 * k * (1 - k) * (cy - a.y) + k * k * (z.y - a.y)) }); } return P; }
const MRL_FLOOR = 346;
// the crescent along P, W wide, pr its outline (0 the moon's, both points sharp; 1 the blade's, blunt at the shaft). heat(k): 1 white-hot, 0 the moon's own face
function mreMoonBand(q, P, W, pr, heat) {
  const N = P.length - 1, c = P[N >> 1], ix = (P[0].x + P[N].x) / 2 - c.x, iy = (P[0].y + P[N].y) / 2 - c.y, il = Math.hypot(ix, iy) || 1, C = MRE_MOONC;
  for (let i = 0; i <= N; i++) {
    const k = i / N, w = W * lerp(Math.sin(Math.PI * k), Math.pow(Math.sin(Math.PI * clamp(k * 0.86 + 0.14, 0, 1)), 0.75), pr), h = heat ? heat(k) : 0;
    for (let j = 0; j < w; j += 1.5) {          // its edge white, then the moon's own face, craters and all, and a dark back
      const f = j / w, y = P[i].y - iy / il * (j - w * 0.3); if (y > MRL_FLOOR) continue; const r = flbNoise(i / 7 + 3, j / 5 + 9, 23), pit = f > 0.2 && r > 0.63 ? 1 : 0;
      mrfPx(q, P[i].x - ix / il * (j - w * 0.3), y, 2, 2, h > f * 0.8 + r * 0.25 ? (h > 0.75 && f < 0.55 ? '#fff6dc' : '#f0c878') : C[f < 0.09 ? 0 : f > 0.86 ? 4 : Math.min(4, (f < 0.5 ? 1 : 2) + pit)]);
    }
  }
}
FX_KINDS.mreMoonBlade = (q, e, u, dt, t) => {
  const B = e.v.mrpB; if (!B) return; if (e.a.done && t > e.a.lastL + 0.2 && e.a.lastL < e.a.t0 + MRL.hit - 0.05) { e.life = Math.min(e.life, dt + 0.01); return; }
  const s = t - e.a.t0, S = mreMoonS(s), N = Math.round(30 * S), P = mreMoonCurve(B, S, N), c = P[N >> 1], C = MRE_MOONC, hit = e.hits.some(T => t > T - 0.05 && t < T + 0.26);
  mreGlow(q, c.x, Math.min(c.y, MRL_FLOOR), 34 * S, MRE_G, hit ? 0.03 : 0.13);
  // white-hot as it goes on; it cools from the shaft out to the tip
  mreMoonBand(q, P, 5.4 * S, 1, s < 3.75 ? k => clamp(1.15 - (s - MRL.fit - 0.06 - 0.3 * k) / 0.26, 0, 1) : null);
  // moondust running down off it
  for (let i = 0; i < 40; i++) { const H = j => mrfH(i, j, 211), z = (t * 0.8 + H(1)) % 1, p = P[Math.floor(H(2) * N)]; q.globalAlpha = 1 - z; mrfPx(q, p.x + (H(3) - 0.5) * 16, Math.min(MRL_FLOOR, p.y + 60 * z * z), 1, H(4) < 0.3 ? 2 : 1, C[z < 0.3 ? 0 : 1]); } q.globalAlpha = 1;
  const gl = (s - MRL_TOP) / 0.2; if (gl > 0 && gl < 1) { const p = P[Math.floor(gl * N)], r = Math.round(10 + 34 * gl); mreStar(q, p.x, p.y, r, '#ffffff', '#f0c878'); for (let i = -10; i <= 10; i++) { const z = P[clamp(Math.floor(gl * N) + i, 0, N)]; mrfPx(q, z.x - 1, z.y - 1, 3, 3, '#ffffff'); } }
  const g = s - MRL.fit - 0.3; if (g > 0 && g < 0.5) { const p = P[N]; mreStar(q, p.x, p.y, Math.round(26 * Math.sin(g / 0.5 * Math.PI)) + 1, '#ffffff', C[1]); }
};
// what it leaves in the air: the whole of its length, the last third of a second, in fine strokes
FX_KINDS.mreMoonTrail = (q, e, u, dt, t) => {
  const B = e.v.mrpB, H = e.H; if (!B) return; const s = t - e.a.t0; if (!H.length || t > H[H.length - 1].t) { if (H.length && t - H[H.length - 1].t > 0.12) H.length = 0; H.push({ t, P: mreMoonCurve(B, mreMoonS(s), 8) }); } while (H.length && t - H[0].t > 0.3) H.shift();
  q.save(); q.globalCompositeOperation = 'lighter'; q.beginPath(); q.rect(-400, -400, 1500, 400 + MRL_FLOOR); q.clip();
  // a smooth curve through the samples, in fine strokes along the way the blade went: bright at its tip, thin toward the shaft
  const n = H.length, cr = (a, b, c, d, f) => 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f), LN = 30;
  const pt = (h, l) => { const j = Math.min(7, Math.floor(l)), f = l - j; return { x: lerp(h.P[j].x, h.P[j + 1].x, f), y: lerp(h.P[j].y, h.P[j + 1].y, f) }; };
  for (let g = 1; g <= LN && n > 1; g++) {
    const z = g / LN, l = 8 * z, r = mrfH(g, 3, 251), len = 0.3 * (0.35 + 0.65 * r) * (0.4 + 0.6 * z), Q = H.map(h => pt(h, l)); q.lineWidth = 1 + 3.5 * mrfH(g, 5, 251) * z; q.strokeStyle = g === LN ? '#fff0c8' : r > 0.6 ? '#f0c470' : r > 0.25 ? '#c8883c' : '#7c5028';
    for (let i = 1; i < n; i++) {
      const A = Q[Math.max(0, i - 2)], B1 = Q[i - 1], C = Q[i], D = Q[Math.min(n - 1, i + 1)], v = Math.hypot(C.x - B1.x, C.y - B1.y) / Math.max(1e-3, H[i].t - H[i - 1].t); if (H[i].t > e.stop || v < 260) continue;
      for (let m = 0; m < 4; m++) { const f0 = m / 4, f1 = (m + 1) / 4, age = t - lerp(H[i - 1].t, H[i].t, f1), o = Math.pow(clamp(1 - age / len, 0, 1), 1.3) * clamp((v - 260) / 500, 0, 1); if (o < 0.02) continue; q.globalAlpha = o * (0.22 + 0.5 * z * z); q.beginPath(); q.moveTo(cr(A.x, B1.x, C.x, D.x, f0), cr(A.y, B1.y, C.y, D.y, f0)); q.lineTo(cr(A.x, B1.x, C.x, D.x, f1), cr(A.y, B1.y, C.y, D.y, f1)); q.stroke(); }
    }
  }
  // and on top, the last sixth of a second as a hard-edged swoosh in three flat tones, thin at its tail
  if (Settings.motion !== 'reduced' && n > 2) {
    const T = []; for (let i = 1; i < n; i++) { const v = Math.hypot(H[i].P[8].x - H[i - 1].P[8].x, H[i].P[8].y - H[i - 1].P[8].y) / Math.max(1e-3, H[i].t - H[i - 1].t); if (v < 420 || H[i].t > e.stop) { T.length = 0; continue; } const w = [H[Math.max(0, i - 2)], H[i - 1], H[i], H[Math.min(n - 1, i + 1)]]; for (let m = 0; m < 5; m++) T.push({ w, f: (m + 1) / 5, t: lerp(H[i - 1].t, H[i].t, (m + 1) / 5) }); }
    q.globalCompositeOperation = 'source-over'; const at = (o, l) => { const Z = o.w.map(h => pt(h, l)); return { x: cr(Z[0].x, Z[1].x, Z[2].x, Z[3].x, o.f), y: cr(Z[0].y, Z[1].y, Z[2].y, Z[3].y, o.f) }; };
    for (const [len, w, c, al] of [[0.19, 0.42, '#a8402c', 0.3], [0.16, 0.26, '#e09a3c', 0.5], [0.12, 0.1, '#fff0c8', 0.9]]) { q.globalAlpha = al;          // (2026-12-23: light you can see through, brightest at the edge. It was three flat bands of brown)
      const U = T.filter(o => t - o.t < len); if (U.length < 3) continue; q.fillStyle = c; q.beginPath(); U.forEach((o, i) => { const p = at(o, 7.99); if (i) q.lineTo(p.x, p.y); else q.moveTo(p.x, p.y); }); for (let i = U.length - 1; i >= 0; i--) { const p = at(U[i], 7.99 * (1 - w * Math.pow(1 - (t - U[i].t) / len, 0.8))); q.lineTo(p.x, p.y); } q.fill(); }
  }
  q.restore(); q.globalAlpha = 1;
};
// the scythe in the moon: light in the cracks, running out from where the point went in
FX_KINDS.mreCrack = (q, e, u, dt, t) => {
  const O = mreMoonAt(t), B = e.v.mrpB, M = MR_MOON; if (!B) return; const x0 = clamp(B.tip.x, M.x + O.x - 34, M.x + O.x + 34), y0 = clamp(B.tip.y, M.y + O.y - 34, M.y + O.y + 34), Z = O.z, g = clamp(dt / (e.life * 0.85), 0, 1);
  for (let i = 0; i < 9; i++) { let x = x0, y = y0, a = i / 9 * TAU + mrfH(i, 1, 5); const L = (26 + 50 * mrfH(i, 2, 5)) * g * Z; for (let k = 0; k < L; k += 3) { if (k % 12 === 0) a += (mrfH(i, 10 + k, 5) - 0.5) * 1.5; const nx = x + Math.cos(a) * 3, ny = y + Math.sin(a) * 3; if (Math.hypot(nx - M.x - O.x, ny - M.y - O.y) > M.r * Z - 1 || ny > (typeof hnightCrest === 'function' ? hnightCrest(nx) : 160) - 2) break; mrfLine(q, { x, y }, { x: nx, y: ny }, k < L * 0.4 ? 2 : 1, k < L * 0.6 ? '#ffffff' : MRE_MOONC[1]); x = nx; y = ny; } }
  mreGlow(q, x0, y0, 26 + 40 * g, MRE_G, 0.25 + 0.35 * g); for (let i = 0; i < 26; i++) { const H = j => mrfH(i, j, 223), z = (dt * 1.6 + H(1)) % 1; if (dt < z * 0.4) continue; q.globalAlpha = 1 - z; mrfPx(q, x0 + (H(2) - 0.5) * 60 * z + 8 * (H(3) - 0.5), y0 + 20 * z + 130 * z * z, H(4) < 0.3 ? 3 : 2, 2, MRE_MOONC[H(5) < 0.5 ? 1 : 2]); } q.globalAlpha = 1;
};
// the moon under her feet: dust and chips off it where she lands on it, more where she kicks off
FX_KINDS.mreKick = (q, e, u, dt) => {
  const c = e.c || (e.c = { x: e.v.x - 14, y: e.v.y - 168 }), n = e.big ? 34 : 16; for (let i = 0; i < n; i++) { const H = j => mrfH(i, j, 291), a = Math.PI + (H(1) - 0.5) * 2.6, r = (e.big ? 90 : 44) * (0.3 + H(2)) * easeOut(u), s = Math.max(1, (e.big ? 4 : 3) * (1 - u) * (0.5 + H(3))); mrfPx(q, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r + 40 * u * u, s, s, MRE_MOONC[H(4) < 0.4 ? 0 : 1 + Math.floor(H(5) * 2)]); }
};
// loose: the whole moon goes over with her on the end of her scythe, its far rim along the blade, and it is cut away from the other side as it
// goes, full to half to nothing but that rim. What is left IS the blade, at MRL.fit, as she lands: there is no crescent before that
// a curve as a place, an angle, a length and a shape, so that the moon's rim can turn into the blade without folding up on the way
const mreCresOf = P => { const N = P.length - 1, a = P[0], z = P[N], l = Math.hypot(z.x - a.x, z.y - a.y) || 1, c = (z.x - a.x) / l, s = (z.y - a.y) / l, m = { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2 }; return { m, l, c, s, Q: P.map(p => ({ x: ((p.x - m.x) * c + (p.y - m.y) * s) / l, y: ((p.y - m.y) * c - (p.x - m.x) * s) / l })) }; };
FX_KINDS.mreTorn = (q, e, u, dt, t) => {
  const B = e.v.mrpB, M = MR_MOON; if (!B) return; const s = t - e.a.t0, O = e.O || (e.O = mreMoonAt(e.a.t0 + MRL.rip - 0.001)), N = 120, Z = mreCresOf(mreMoonCurve(B, 4.5, N)), sg = Math.sign(Z.Q[N >> 1].y) || 1;
  const on = smooth(clamp((s - MRL.rip) / 0.2, 0, 1)), k = clamp((s - MRL.rip - 0.12) / (MRL.fit - MRL.rip - 0.12), 0, 1), w = lerp(k, smooth(k), 0.5), f = 1 - w, g = smooth(clamp((w - 0.35) / 0.65, 0, 1)), l = lerp(M.r * 2 * lerp(O.z, 1.6, on), Z.l, g);
  // its rim, from half a circle to the blade's own curve; its near end always on the end of the shaft
  const Q = Z.Q.map((p, i) => { const a = Math.PI * i / N; return { x: lerp(-Math.cos(a) * 0.5, p.x, g), y: lerp(sg * Math.sin(a) * 0.5, p.y, g) }; }), h = (l - Z.l) / 2 - 5 * (1 - g), m = { x: lerp(M.x + O.x, Z.m.x + Z.c * h, on), y: lerp(M.y + O.y, Z.m.y + Z.s * h, on) };
  const at = (x, y) => ({ x: m.x + (x * Z.c - y * Z.s) * l, y: m.y + (x * Z.s + y * Z.c) * l }), R = Q.map(p => at(p.x, p.y)), I = Q.map(p => at(p.x, p.y * (1 - 2 * f))), c = R[N >> 1];
  // the way its rim has just come, in flat tones
  const H = e.H || (e.H = []); if (!H.length || t > H[H.length - 1].t) H.push({ t, R }); while (H.length && t - H[0].t > 0.12) H.shift();
  if (Settings.motion !== 'reduced' && on > 0.6) for (const [d, col, W] of [[0.11, '#7c1c2c', 0.4], [0.075, '#b06c28', 0.5], [0.04, '#d0a458', 0.6]]) { const G = H.find(o => t - o.t <= d); if (!G || G === H[H.length - 1]) continue; q.globalAlpha = W * smooth(clamp((w - 0.35) / 0.3, 0, 1)); q.fillStyle = col; q.beginPath(); for (let i = 0; i <= N; i += 4) q.lineTo(G.R[i].x, Math.min(MRL_FLOOR, G.R[i].y)); for (let i = N; i >= 0; i -= 4) q.lineTo(R[i].x, Math.min(MRL_FLOOR, R[i].y)); q.fill(); } q.globalAlpha = 1;
  mreGlow(q, m.x, Math.min(m.y, MRL_FLOOR), l * 0.55, MRE_G, 0.07 + 0.07 * w);
  // what is left of it, by its own face, turning with her
  q.save(); q.beginPath(); q.rect(-400, -400, 1500, 400 + MRL_FLOOR); q.clip(); q.beginPath(); for (const p of R) q.lineTo(p.x, p.y); for (let i = N; i >= 0; i--) q.lineTo(I[i].x, I[i].y); q.closePath(); q.clip(); q.translate(m.x, m.y); q.rotate(Math.atan2(Z.s, Z.c)); q.drawImage(mrMoonSpr(), -l / 2 - 1, -l / 2 - 1, l + 2, l + 2); q.restore();
  // the light of what goes runs into the rim: it thickens, white-hot, into her blade
  if (on > 0.3) mreMoonBand(q, R, lerp(2, 5.4 * 4.5, clamp((on - 0.3) / 0.7, 0, 1) * lerp(0.2, 1, w)), w, () => 0.75 + 0.25 * w);
  // the edge of the cut, burning, and streaks from it across to the rim
  if (w > 0 && w < 1) { for (let i = 2; i < N - 1; i++) { const z = flbNoise(i / 9, s * 14, 77), p = I[i], a = R[i], b = 4 * z / (l || 1); mrfPx(q, p.x - 1, Math.min(MRL_FLOOR, p.y), 2 + 2 * z, 2 + 2 * z, z > 0.5 ? '#fff6dc' : '#f0c878'); if (i % 5 === 0) { const o = (s * 5 + mrfH(i, 1, 353)) % 1, v = Math.min(1, o + 0.22); q.globalAlpha = 0.8 * Math.sin(Math.PI * o); mrfLine(q, { x: lerp(p.x, a.x, o), y: lerp(p.y, a.y, o) }, { x: lerp(p.x, a.x, v), y: lerp(p.y, a.y, v) }, 1, '#fff6dc'); q.globalAlpha = 1; } } }
  // and the pieces that are cut off it, left behind in the air
  const P = e.P || (e.P = []); for (; P.length < 190 && P.length / 190 < w; ) { const n = P.length, i = 6 + Math.floor(mrfH(n, 1, 331) * (N - 12)), p = I[i], a = R[i], d = Math.hypot(p.x - a.x, p.y - a.y) || 1, v = 30 + 110 * mrfH(n, 2, 331); P.push({ t, x: p.x, y: p.y, vx: (p.x - a.x) / d * v, vy: (p.y - a.y) / d * v }); }
  P.forEach((p, n) => { const d = t - p.t, L = 0.3 + 0.45 * mrfH(n, 3, 331), z = d / L, big = n % 5 === 0; if (z > 1) return; q.globalAlpha = 1 - z * z; const b = big ? Math.max(1, Math.ceil(7 * (1 - z) * (0.5 + mrfH(n, 4, 331)))) : 2; mrfPx(q, p.x + p.vx * easeOut(z) * 0.5, Math.min(MRL_FLOOR, p.y + p.vy * easeOut(z) * 0.5 + 46 * z * z), b, big ? b : 1 + n % 2, MRE_MOONC[big ? 1 + n % 3 : n % 2]); }); q.globalAlpha = 1;
};
// it goes on: its own shape thrown outward twice, cracks of light back down the shaft, and sparks off the join
FX_KINDS.mreLock = (q, e, u, dt) => {
  const B = e.v.mrpB; if (!B) return; const P = mreMoonCurve(B, 4, 40), m = P[20], X = (P[0].x + P[40].x) / 2 - m.x, Y = (P[0].y + P[40].y) / 2 - m.y, l = Math.hypot(X, Y) || 1;
  for (const [d, R, c] of [[0, 60, '#f0c878'], [0.07, 38, '#b04c28']]) { const k = clamp((dt - d) / 0.34, 0, 1); if (k <= 0 || k >= 1) continue; const g = easeOut(k) * R, W = 9 * (1 - k); q.globalAlpha = 1 - k * k; q.fillStyle = c; q.beginPath(); const at = (i, o) => { const h = Math.sin(Math.PI * i / 40); q.lineTo(lerp(m.x, P[i].x, 1 + 0.2 * g / 40) - X / l * (g * (0.4 + 0.6 * h) - o * W * h), lerp(m.y, P[i].y, 1 + 0.2 * g / 40) - Y / l * (g * (0.4 + 0.6 * h) - o * W * h)); }; for (let i = 0; i <= 40; i += 2) at(i, 0); for (let i = 40; i >= 0; i -= 2) at(i, 1); q.fill(); }
  q.globalAlpha = 1; const k = clamp(dt / 0.3, 0, 1); if (k < 1) { mreStar(q, B.top.x, B.top.y, Math.round(8 + 34 * (1 - k)), '#ffffff', '#f0c878'); mrfLine(q, B.top, { x: lerp(B.top.x, B.grip.x, easeOut(k)), y: lerp(B.top.y, B.grip.y, easeOut(k)) }, 2, '#fff6dc'); }
  for (let i = 0; i < 46; i++) { const H = j => mrfH(i, j, 347), L = 0.25 + 0.4 * H(1), z = dt / L; if (z > 1) continue; const a = H(2) * TAU, r = (30 + 100 * H(3)) * easeOut(z), p = { x: B.top.x + Math.cos(a) * r, y: B.top.y + Math.sin(a) * r * 0.7 + 60 * z * z }; q.globalAlpha = 1 - z * z; mrfLine(q, p, { x: p.x - Math.cos(a) * 9 * (1 - z), y: p.y - Math.sin(a) * 7 * (1 - z) }, i % 4 ? 1 : 2, i % 3 ? '#f0c878' : '#fff6dc'); } q.globalAlpha = 1;
};
// where the moon was: a hole in the sky with a thin burning rim, going out
FX_KINDS.mreHole = (q, e, u, dt) => { const M = MR_MOON, o = mreOut(dt, e.life, 0.5), big = M.r * lerp(1.85, 1, smooth(clamp(dt / 0.5, 0, 1))); for (let i = 0; i < 260; i++) { const a = i / 260 * TAU, f = flbNoise(i / 9, dt * 2, 31); q.globalAlpha = o * (0.15 + 0.6 * f) * (dt < 0.6 ? 1 : 0.5); const r = big + 2 * Math.sin(i * 0.7 + dt * 3); mrfPx(q, M.x + Math.cos(a) * r, M.y + Math.sin(a) * r, 1, 1, MRE_MOONC[f > 0.5 ? 1 : 2]); } q.globalAlpha = 1; };
// everything loose on the ground goes round with her, faster each turn. e.front: the half in front of them
FX_KINDS.mreStorm = (q, e, u, dt) => {
  const o = smooth(clamp(dt / 0.6, 0, 1)) * mreOut(dt, e.life, 0.5), th = 3 * dt + 1.1 * dt * dt, lift = clamp((dt - 2.4) / 1.2, 0, 1);
  for (let i = 0; i < 150; i++) {
    const H = j => mrfH(i, j, 233), a = H(1) * TAU - th * (0.6 + 0.6 * H(2)), front = Math.sin(a) > 0; if (front !== !!e.front) continue; const r = 70 + 190 * H(3), h = (6 + 60 * H(4) * H(4)) * (1 + 1.6 * lift), P = z => ({ x: e.x + Math.cos(a + z) * r, y: e.y + Math.sin(a + z) * r * 0.36 - h }), L = 0.06 + 0.1 * clamp(dt / 3, 0, 1);
    q.globalAlpha = o * (front ? 0.85 : 0.6); const p = P(0); mrfLine(q, P(L), p, 1, MRG[i % 3 ? 2 : 1]); if (i % 4 === 0) { mrfPx(q, p.x - 1, p.y - 1, 3, 2, MRG[0]); }
  }
  for (let i = 0; i < 6; i++) { const a = i * 137 - th * (50 + i * 4), r = 100 + i * 26; if (!e.front) mrfArc(q, { x: e.x, y: e.y - 6 * (i % 3) }, r, r * 0.36, a, a + 34, 5, [MRM[2], MRM[3], MRM[3], MRM[4]], 0.45 * o); } q.globalAlpha = 1;
};
// the place the moon went into the ground: a crescent burned in it, hot, cooling
FX_KINDS.mreBurn = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.1, 0, 1)), hot = 1 - clamp((dt - 0.15) / 1.5, 0, 1), o = mreOut(dt, e.life, 0.8);
  for (let i = -70; i <= 70; i++) { const k = i / 70; if (Math.abs(k) > g) continue; const w = 17 * Math.pow(1 - k * k, 0.8), x = e.x + i * 1.9, y = e.y + 8 - 15 * k * k, j = 2 * mrfH(i, 1, 9); q.globalAlpha = 0.8 * o; mrfPx(q, x, y - w * 0.5 - j, 2, Math.ceil(w + j * 2), '#140c14'); q.globalAlpha = o * hot; mrfPx(q, x, y - w * 0.3, 2, Math.ceil(w * 0.6), MRG[2]); if (w > 5) mrfPx(q, x, y - w * 0.12, 2, Math.ceil(w * 0.3), hot > 0.6 ? MRG[0] : MRG[1]); }
  for (let n = 0; n < 11; n++) { let x = e.x + (n - 5) * 24, y = e.y + 6, a = n < 5.5 ? Math.PI - 0.2 - n * 0.08 : 0.2 + (n - 5) * 0.08; a += n % 2 ? 0.5 : -0.4; for (let k = 0; k < 46 * g; k += 3) { const X = x + Math.cos(a) * 3, Y = y + Math.sin(a) * 1.3; q.globalAlpha = o * 0.9; mrfLine(q, { x, y }, { x: X, y: Y }, 1, hot > 0.3 ? MRG[k < 20 ? 0 : 1] : '#140c14'); x = X; y = Y; if (k % 9 === 0) a += (mrfH(n, k, 13) - 0.5) * 1.3; } }
  q.globalAlpha = 1;
};
// it breaks: pieces of the moon thrown out, down, lying a moment, and then up again, round each other, to where it was
FX_KINDS.mrePieces = (q, e, u, dt) => {
  const M = MR_MOON, up = e.up, n = 84;
  for (let i = 0; i < n; i++) {
    const H = j => mrfH(i, j, 239), vx = (H(1) - 0.5) * 420, vy = -90 - 210 * H(2), x0 = e.x + (H(3) - 0.5) * 60, y0 = e.y - 130 * H(4), gy = e.y - 34 + 62 * H(5), T = dt, tl = (-vy + Math.sqrt(vy * vy + 2 * 620 * Math.max(1, gy - y0))) / 620, s = Math.min(T, tl); let x = x0 + vx * s, y = Math.min(gy, y0 + vy * s + 310 * s * s), r = 2 + 5 * H(6) * H(6);
    const b = up + 0.35 * H(7), k = clamp((T - b) / (0.75 + 0.2 * H(8)), 0, 1); if (k >= 1) continue;
    if (k > 0) { const f = k * k * (3 - 2 * k), a = H(9) * TAU + 5 * k, R = 60 * Math.sin(k * Math.PI); x = lerp(x, M.x, f) + Math.cos(a) * R; y = lerp(y, M.y, f * f) + Math.sin(a) * R * 0.4; mrfLine(q, { x: x - Math.cos(a + 1.5) * 6, y: y + 11 * Math.sin(k * Math.PI) }, { x, y }, 1, MRE_MOONC[1]); r *= 1 - 0.4 * k; }
    const w = Math.max(1, Math.round(r * (T < tl ? 0.6 + 0.4 * Math.abs(Math.cos(T * 12 + i)) : 1))), h = Math.max(1, Math.round(r * 0.8)); for (let j = -h; j <= h; j++) { const z = 1 - Math.abs(j / h) * (0.55 + 0.4 * mrfH(i, j + 40, 7)), l = Math.max(1, w * z), o = (mrfH(i, j + 80, 7) - 0.5) * 1.5; mrfPx(q, x - l + o, y + j, Math.max(1, Math.round(l * 2)), 1, MRE_MOONC[j < -h * 0.6 ? 0 : j < h * 0.1 ? 1 : j < h * 0.6 ? 2 : 3]); }          // (broken rock, lit from above)
  }
};
for (const k of ['mreBurn']) FX_FLOOR.add(k);
{
  const fx2 = ART.reaper.actFx, over1 = ART.reaper.drawOver;
  // (the moon blade has its own trail)
  ART.reaper.drawOver = function (q, v, t) { const a = View.F && View.F.act; if (a && a.actor === v.u && a.id === 'mrpLast' && t > a.t0 + MRL.rip && t < a.t0 + MRL.hit + 0.5) { v.mrpT = []; return; } return over1.apply(this, arguments); };
  ART.reaper.actFx = function (V, a, t, due, dir) {
    if (a.id !== 'mrpLast') return fx2.call(this, V, a, t, due, dir); const v = V.of(a.actor); if (!v || !a.blows[0]) return;
    const T0 = a.t0, at = s => T0 + s, play = (k, s, o) => Sfx.play(k, Math.max(0, at(s) - t), o), K = (n, s, life, o) => Fx.kind(n, Object.assign({ t0: at(s), life }, o)), shake = (s, amp, len) => { V.shake = { t0: at(s), amp, dir: 0, len }; }, light = (x, y, r, s, A, life) => V.lights.push({ x, y, r, col: [255, 214, 130], a: A, t0: at(s), life }), dust = (x, y, s, n, r, seed) => K('mrpDust', s, 0.4 + 0.03 * r, { x, y, n, r, seed });
    const H = mrlLiving(a), live = g => !(a.done && a.lastL < at(MRP_LAST[g]) - 0.05), P = mrpSpot(V, a, at(4.2)), M = MR_MOON;
    if (due('m0', at(0.1))) { M.dark = null; M.split = null; M.last = { hook: at(MRL.hook), rip: at(MRL.rip), back: at(MRL.back) }; K('mreDark', 0.2, 8.9, { a: 0.3, in: 0.8, out: 1.2 }); K('mreSuck', 0.15, 0.7, { v, C: MRE_GOLD }); play('mrpHum', 0.2, { d: 0.7 }); }
    if (due('m1', at(0.74))) { K('mreLeap', 0.74, 0.65, { x: v.u.x, y: v.u.y, d: dir }); play('mrpLeap', 0.74); dust(v.u.x, v.u.y, 0.74, 8, 13, 3); shake(0.74, 4, 0.15); }
    if (due('m1b', at(1.72))) { play('mrpStep', 1.72); shake(1.72, 5, 0.18); K('mreKick', 1.72, 0.4, { v }); }          // (her feet meet the moon)
    if (due('m3b', at(2.24))) K('mreKick', 2.24, 0.45, { v, big: 1 });
    // over them and back: pushing off, and coming down
    for (const [n, s, d] of [['va', 4.54, 5.06], ['vb', 5.67, 6.17]]) { if (a.done) break; if (due(n, at(s))) { play('mrpLeap', s); play('mrpSwish', s + 0.1, { big: 1, long: 1 }); dust(v.x, v.y + 2, s, 7, 11, 4); K('mreLeap', s, 0.5, { x: v.x, y: v.y, d: n === 'va' ? dir : -dir }); } if (due(n + 'd', at(d))) { play('mrpStep', d); dust(v.x, v.y + 2, d, 8, 12, 6); shake(d, 4, 0.16); } }
    if (due('m2', at(MRL.hook))) { play('mrpCut', MRL.hook, { big: 1 }); play('mreGroan', MRL.hook + 0.05); play('mrpBell', MRL.hook); K('mreCrack', MRL.hook, MRL.rip - MRL.hook, { v }); shake(MRL.hook, 7, 0.2); K('mrpFlash', MRL.hook, 0.14, { a: 0.08 }); }
    if (due('m2b', at(1.75))) shake(1.75, 3, 0.45);
    if (due('m3', at(MRL.rip))) { play('mreShatter', MRL.rip, { big: 1 }); play('mreSky', MRL.rip, { big: 1 }); play('mreDim', MRL.rip); K('mreTorn', MRL.rip, MRL.fit - MRL.rip, { v, a, hitBehind: v.u }); K('mreHole', MRL.pull, MRL.back - MRL.pull, {}); K('mreDark', MRL.rip, 7.1, { a: 0.34, in: 0.25, out: 0.9 }); K('mrpFlash', MRL.rip, 0.2, { a: 0.14 }); shake(MRL.rip, 9, 0.3);
      for (let i = 0; i < 3; i++) play('mrpSwish', MRL.rip + 0.04 + i * 0.1, { i }); }
    if (due('m3c', at(MRL.pull))) { play('mrpSwish', MRL.pull - 0.06, { big: 1, long: 1 }); }
    if (due('m4', at(2.8))) play('mrpStep', 2.8);
    // and it is her blade
    if (due('m4b', at(MRL.fit))) { const s = MRL.fit; K('mreMoonTrail', s + 0.3, MRL.hit - s + 0.2, { v, a, H: [], stop: at(MRL.hit + 0.1), hitBehind: v.u }); K('mreMoonBlade', s, MRL.hit + 0.2 - s, { v, a, hits: MRP_LAST.map(at), hitBehind: v.u }); K('mreLock', s, 0.7, { v });
      play('mrpCut', s, { big: 1, huge: 1 }); play('mrpBell', s); play('mrpQuake', s); play('mreGlint', s + 0.32); dust(v.x, v.y + 2, s, 8, 11, 9); shake(s, 11, 0.34); K('mrpFlash', s, 0.14, { a: 0.1 }); K('mrpTear', s, 2, { x: v.x, y: v.y + 2, d: -dir, seed: 14 }); light(v.x, v.y - 40, 220, s, 0.2, 0.7); }
    if (due('m5', at(3.2))) { K('mreStorm', 3.2, 5.3, { x: P.x + dir * 50, y: P.y - 8, hitBehind: mrlBack(H) }); K('mreStorm', 3.2, 5.3, { x: P.x + dir * 50, y: P.y - 8, front: 1 }); play('mrpRustle', 3.2, { d: 3.6 }); play('mrpDrag', 3.45, { d: 0.6 }); for (let i = 0; i < 4; i++) play('mrpStep', 3.48 + i * 0.14, { run: 1 }); }
    // in front of her most of the time; behind all of them while it is in them
    const tr = Fx.list.filter(e => (e.type === 'mreMoonBlade' || e.type === 'mreMoonTrail') && e.a === a), inn = MRP_LAST.some(s => t > at(s) - 0.05 && t < at(s) + 0.2), back = mrlBack(H); for (const e of tr) e.hitBehind = inn && back && back.y < v.u.y + 60 ? back : v.u;
    MRP_LAST.forEach((s, g) => {
      const big = g === 3; if (due('w' + g, at(s - 0.22)) && live(g)) play('mrpSwish', s - 0.22, { big: 1, i: g, long: big }); if (!live(g) || !due('b' + g, at(s))) return;
      play('mrpCut', s, { big: 1, i: g, huge: big }); shake(s, big ? 15 : 6 + g, big ? 0.55 : 0.2); K('mrpFlash', s, 0.16, { a: big ? 0.1 : 0.05 });
      for (const [i, h] of H.entries()) {
        K('mreShoots', s, big ? 1 : 0.5, { x: h.x, y: h.y + 2, r: big ? 22 : 12, n: big ? 17 : 13, h: big ? 52 : 34, C: MRE_GOLD, seed: 61 + i + g * 3, hitBehind: h }); K('mreScar', s, 0.9, { x: h.x + dir * 4, y: h.y - 25, an: dir > 0 ? (big ? 70 : 4) : big ? 110 : 176, d: dir, r: big ? 46 : 34, w: big ? 7 : 5, gold: true, big, seed: 301 + i + g * 5, until: at(s) + 0.22, hitBehind: h });
      }
      if (big) { const c = { x: H.reduce((n, h) => n + h.x, 0) / H.length, y: H.reduce((n, h) => n + h.y, 0) / H.length + 14 }; K('mreBurn', s + 0.06, 3.4, { x: c.x, y: c.y }); K('mrePieces', s + 0.1, 3, { x: c.x, y: c.y, up: 1.0 }); K('mreBlast', s, 0.62, { x: c.x, y: c.y - 10, hitBehind: H[0] }); dust(c.x, c.y + 8, s + 0.08, 14, 15, 8); play('mrpQuake', s); play('mreSky', s, { big: 1 }); play('mreShatter', s + 0.12, { big: 1 }); light(c.x, c.y - 40, 300, s, 0.2, 0.8); K('mreGrain', s + 0.1, 2.6, { n: 90 }); }
    });
    if (live(3) && due('m6', at(6.6))) { play('mrpLeap', 6.6); play('mrpHum', 7, { d: 0.9 }); play('mreGlint', MRL_TOP); play('mreHush', MRL_TOP + 0.04); play('mrpSwish', 7.72, { big: 1, long: 1 }); K('mreLift', 7.05, 1.9, { x: 252, y: 300, hit: MRL.hit - 7.05, hitBehind: H[0] }); dust(v.x, v.y + 2, 6.6, 8, 12, 5); K('mreLeap', 6.6, 0.65, { x: v.x, y: v.y, d: dir }); }
    if (due('m7', at(MRL.back))) { play('mrpBell', MRL.back); play('mreGlint', MRL.back + 0.1); M.pulse = at(MRL.back + 0.05); light(M.x, M.y + 60, 260, MRL.back, 0.12, 0.8); }
    if (a.done && due('m8', at(11.09))) { play('mrpStep', 11.09); dust(v.u.x, v.u.y + 1, 11.09, 4, 7, 6); }
  };
  function mrlLiving(a) { const S = []; for (const b of a.blows) if (b.tgt && !S.includes(b.tgt)) S.push(b.tgt); return S.sort((p, q) => p.y - q.y); }
  function mrlBack(H) { return H[0] || null; }
  // THE CAMERA. [s, x, y, zoom, how much of it is ours, how far it is on HER and not on x, y]. In close as she gathers, out as she goes; a long
  // slow push while she hauls on the moon; down with her and in on her as she lands; wide for the swings (all three of them always in it
  // for the half second before a blow) with a step in on each one; up with her, close at the top, and out again for the dive
  const CAM = [[0, 400, 190, 1.1, 0, 0], [0.1, 440, 230, 1.15, 1, 0.6], [0.5, 440, 230, 2.1, 1, 1], [0.7, 440, 230, 2.2, 1, 1], [0.95, 430, 170, 1.35, 1, 0.6], [1.36, 424, 128, 1.5, 1, 0], [1.8, 424, 124, 1.62, 1, 0], [2.2, 428, 116, 1.9, 1, 0.1], [2.34, 430, 100, 1.14, 1, 0], [2.56, 428, 140, 1.1, 1, 0], [2.74, 416, 176, 1.16, 1, 0], [2.88, 418, 194, 1.48, 1, 0.1], [3.4, 418, 198, 1.4, 1, 0.1],
    [3.72, 340, 196, 1.05, 1, 0.2], [4.1, 300, 206, 1.1, 1, 0], [4.24, 280, 226, 1.3, 1, 0], [4.55, 270, 186, 1.12, 1, 0.2], [4.82, 250, 180, 1.28, 1, 0.5], [5.25, 250, 206, 1.08, 1, 0], [5.4, 250, 228, 1.3, 1, 0], [5.7, 270, 186, 1.12, 1, 0.2], [5.95, 300, 180, 1.28, 1, 0.5], [6.38, 290, 206, 1.08, 1, 0], [6.54, 284, 224, 1.28, 1, 0],
    [6.95, 310, 170, 1.12, 1, 0.5], [7.4, 310, 150, 1.6, 1, 0.9], [7.66, 310, 150, 1.8, 1, 0.92], [7.88, 306, 180, 1.04, 1, 0], [8.25, 300, 182, 1.04, 1, 0], [8.36, 276, 220, 1.26, 1, 0], [8.9, 296, 190, 1.04, 1, 0], [9.6, 320, 200, 1.12, 1, 0], [10.3, 350, 172, 1.14, 1, 0], [10.8, 350, 178, 1.06, 1, 0], [11.4, 330, 178, 1.02, 0, 0]];
  const cam2 = ART.reaper.cineCam;
  ART.reaper.cineCam = function (V, a, t, c) {
    if (a.id !== 'mrpLast' || Settings.motion === 'reduced') return cam2.call(this, V, a, t, c); const s = t - a.t0; if (a.done && a.lastL < a.t0 + MRL.hit - 0.05) return null;
    let i = 1; while (i < CAM.length - 1 && CAM[i][0] < s) i++; const A = CAM[i - 1], B = CAM[i], k = smooth(clamp((s - A[0]) / (B[0] - A[0]), 0, 1)), n = j => lerp(A[j], B[j], k), w = n(4), f = n(5), v = V.of(a.actor), hx = v ? v.x - 6 : 0, hy = v ? v.y - 24 - ((v.p && v.p.air) || 0) : 0; return w <= 0 ? null : { x: lerp(c.x, lerp(n(1), hx, f), w), y: lerp(c.y, lerp(n(2), hy, f), w), z: lerp(c.z, n(3), w) };
  };
}
Object.assign(SOUNDS, {
  // the air going out of everything at the top of the last leap
  mreHush(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 2600, f1: 300, q: 1.2, gain: 0.16, attack: 0.02 }); S.tone(t, 0.7, { type: 'sine', f0: 1320, f1: 1318, gain: 0.03, attack: 0.15 }); },
  // the moon held, and not wanting to come: stone under strain
  mreGroan(S, t) { S.noise(t, 0.85, { filter: 'bandpass', f0: 160, f1: 420, q: 3, gain: 0.4, attack: 0.15 }); S.tone(t, 0.85, { type: 'sawtooth', f0: 52, f1: 78, gain: 0.05, attack: 0.2 }); S.tone(t, 0.85, { type: 'sine', f0: 208, f1: 311, gain: 0.05, attack: 0.4 }); for (let i = 0; i < 6; i++) S.noise(t + 0.15 + i * 0.12, 0.05, { filter: 'highpass', f0: 2400, gain: 0.12, attack: 0.001 }); },
});

// ================================================================ MOON SCYTHE, MORE ANIME (2026-12-19, the user: "could be more anime")
// The moon swells behind her for a silhouette shot; speed lines; flat ink impact frames as it tears loose and as it lands; a
// gleam down the blade at the top, and the clock holding its breath; the picture itself cut in two; hard-edged cel shapes for
// the swings and the blast. All of it only with full motion on (Settings.motion).
const MRL_INK = { k: '#0a0610', r: '#7c1c2c', g: '#a07434', c: '#b8a47c' };
const mrlOn = () => { const a = View.F && (View.F.act || View.F.lastAct); return a && a.id === 'mrpLast' && a.actor && Settings.motion !== 'reduced' ? a : null; };
// the rocks coming up out of the ground round them while she hangs over them, then thrown by the landing
FX_KINDS.mreLift = (q, e, u, dt) => {
  for (let i = 0; i < 46; i++) {
    const H = j => mrfH(i, j, 263), b = 0.5 * H(1), s = dt - b; if (s < 0) continue; const z = e.hit - b, f = dt - e.hit, r = 1.5 + 5 * H(2) * H(2); let x = e.x + (H(3) - 0.5) * 330, y = e.y - 40 + 78 * H(4); const up = (18 + 80 * H(5)) * Math.pow(Math.min(s, z) / 1.2, 1.5);
    y -= up; if (f > 0) { const d = x < e.x ? -1 : 1; x += d * (160 + 260 * H(6)) * f; y += -190 * f * H(7) + 420 * f * f; if (f > 0.55) continue; }
    const h = Math.max(1, Math.round(r * 0.8)), tw = Math.sin(dt * 3 * (0.5 + H(8)) + i); for (let j = -h; j <= h; j++) { const l = Math.max(1, r * (1 - Math.abs(j / h) * 0.6) * (0.85 + 0.15 * tw)); mrfPx(q, x - l, y + j, Math.round(l * 2), 1, j < -h * 0.3 ? '#8c7a6c' : j < h * 0.4 ? '#4c4450' : '#241f30'); }
    if (f < 0 && i % 2) { q.globalAlpha = 0.5; mrfPx(q, x, y + h + 2, 1, Math.min(14, up * 0.3), '#6c6274'); q.globalAlpha = 1; }
  }
};
// the blast: hard-edged spikes in three flat tones, redrawn twelve times a second, going thin rather than faint
FX_KINDS.mreBlast = (q, e, u, dt) => {
  const fr = Math.floor(dt * 14), g = easeOut(clamp(dt / 0.09, 0, 1)), th = 1 - smooth(clamp((dt - 0.12) / (e.life - 0.12), 0, 1));
  // (dark behind them in the middle, so everyone it hits stands out against it)
  q.globalAlpha = 0.85 * th; q.fillStyle = '#240a1a'; q.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = (i % 2 ? 0.92 : 1.25) + 0.3 * mrfH(i, fr, 283); q.lineTo(e.x + Math.cos(a) * 50 * r, e.y - 16 + Math.sin(a) * (Math.sin(a) > 0 ? 38 : 58) * r); } q.fill(); q.globalAlpha = 1;
  for (const [k, c, w0] of [[1, MRL_INK.r, 1], [0.8, '#b06c28', 0.78], [0.6, '#b89a64', 0.46]]) {
    const K = k === 1 ? th : Math.max(0, th * (k === 0.8 ? 1.15 : 1.3) - (k === 0.8 ? 0.15 : 0.3)); if (K <= 0.02) continue; q.fillStyle = c;
    for (let i = 0; i < 34; i++) { const H = j => mrfH(i, j, 271), a = (i + 0.5) / 34 * TAU + 0.1 * (mrfH(i, fr, 277) - 0.5), up = Math.max(0, -Math.sin(a)), L = 56 + (30 + 70 * H(1) + (90 + 130 * H(2)) * Math.pow(up, 1.5)) * k * g * (0.9 + 0.2 * mrfH(i, fr, 281)) * (1 + 0.25 * dt), w = (9 + 11 * H(3)) * w0 * K, nx = -Math.sin(a), ny = Math.cos(a) * 0.6, ex = e.x + Math.cos(a) * L, ey = e.y + Math.sin(a) * L * (Math.sin(a) > 0 ? 0.3 : 1), ri = 0.8 + 0.45 * H(5), bx = e.x + Math.cos(a) * 50 * ri, by = e.y - 16 + Math.sin(a) * (Math.sin(a) > 0 ? 38 : 58) * ri,          // (open in the middle: whoever it hits is seen)
         mx = (bx + ex) / 2 + nx * 10 * (H(4) - 0.5) * 3, my = (by + ey) / 2 + ny * 10 * (H(4) - 0.5) * 3;
      q.beginPath(); q.moveTo(bx + nx * w, by + ny * w); q.quadraticCurveTo(mx + nx * w * 0.7, my + ny * w * 0.7, ex, ey); q.quadraticCurveTo(mx - nx * w * 0.7, my - ny * w * 0.7, bx - nx * w, by - ny * w); q.fill(); }
  }
};
// speed lines in from the edge of what the camera shows toward (cx, cy), none nearer to it than r0
function mrlFocus(g, t, cx, cy, r0, o, c, sd) {
  const cam = View.camNow || { x: AW / 2, y: AH / 2, z: 1 }, R = 400 / cam.z, fr = Math.floor(t * 16); g.save(); g.fillStyle = c; g.globalAlpha = o;
  for (let i = 0; i < 64; i++) { const H = j => hash2(i, fr + j * 31, sd), a = (i + H(1)) / 64 * TAU, r = r0 * (1 + 0.55 * H(2)), w = (0.004 + 0.016 * H(3) * H(3)) * R, dx = Math.cos(a), dy = Math.sin(a) * 0.72; g.beginPath(); g.moveTo(cx + dx * r, cy + dy * r); g.lineTo(cx + dx * R * 1.5 - dy * w, cy + dy * R * 1.5 + dx * w); g.lineTo(cx + dx * R * 1.5 + dy * w, cy + dy * R * 1.5 - dx * w); g.fill(); }
  g.restore();
}
// a fighter as one flat shape of colour
function mrlSil(g, v, col, o) {
  const st = v && v.st; if (!st || !st.w || v.alpha <= 0) return; const c = v.mrlC = v.mrlC || document.createElement('canvas'); if (c.width < st.w || c.height < st.h) { c.width = st.w; c.height = st.h; } const x = c.getContext('2d');
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  sprDraw(g, { c, w: st.w, h: st.h, ox: st.ox, oy: st.oy, sc: st.sc }, v.x, v.y + v.lift, { flip: v.flip, alpha: o, roll: v.p && v.p.roll ? v.p.roll * D2R : 0, piv: v.p && v.p.piv });
}
// her blade (or the moon) as one flat shape
function mrlCres(g, B, S, w, c) { const P = mreMoonCurve(B, S, 40), m = P[20], ix = (P[0].x + P[40].x) / 2 - m.x, iy = (P[0].y + P[40].y) / 2 - m.y, l = Math.hypot(ix, iy) || 1; g.fillStyle = c; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); for (let i = 40; i >= 0; i--) { const z = w * Math.pow(Math.sin(Math.PI * clamp(i / 40 * 0.86 + 0.14, 0, 1)), 0.75); g.lineTo(P[i].x - ix / l * z, P[i].y - iy / l * z); } g.fill(); }
// one impact frame: a flat ground, ink wedges out from (cx, cy), the shape of light, and everyone as flat shapes
function mrlFrame(g, cx, cy, bg, ink, sd, shape, sil) {
  g.save(); g.fillStyle = bg; g.fillRect(-LPAD, -LPAD, AW + LPAD * 2, AH + LPAD * 2); g.fillStyle = ink;
  for (let i = 0; i < 40; i++) { const H = j => hash2(i, j, sd), a = (i + 0.8 * H(1)) / 40 * TAU, r = 60 + 70 * H(2), w = 4 + 26 * H(3) * H(3), dx = Math.cos(a), dy = Math.sin(a); g.beginPath(); g.moveTo(cx + dx * r, cy + dy * r); g.lineTo(cx + dx * 900 - dy * w * 3, cy + dy * 900 + dx * w * 3); g.lineTo(cx + dx * 900 + dy * w * 3, cy + dy * 900 - dx * w * 3); g.fill(); }
  shape(g); for (const v of View.vis) if (!v.u.down || v.u.side === 'hero') mrlSil(g, v, sil, 1); g.restore();
}
{
  const im0 = View.drawImpact, r0 = View.rate0, win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  // the clock: it catches as the moon comes loose and on each cut, drags at the top of the last leap, and all but stops on the last
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act && mrlOn(); if (!a) return r; const s = t - a.t0, on = L => s >= L && !(a.done && a.lastL < a.t0 + L - 0.05);
    if (s >= MRL.rip && s < MRL.rip + 0.05) return r * 0.3; if (s >= MRL.fit && s < MRL.fit + 0.035) return r * 0.2; if (s > MRL.rip && s < MRL.fit) return r * (1 - 0.5 * win(s, MRL.rip + 0.08, MRL.pull - 0.04, 0.06, 0.06));          // (slow while it is cut)
    if (on(MRL.hit) && s < MRL.hit + 0.06) return r * 0.16; for (const L of MRP_LAST) if (L < MRL.hit && on(L) && s < L + 0.03) return r * 0.35;
    return r * (1 - 0.55 * win(s, MRL_TOP, MRL_TOP + 0.14, 0.07, 0.08));
  };
  let cut = null;
  View.drawImpact = function (g, t) {
    im0.call(this, g, t); const a = mrlOn(); if (!a) return; const s = t - a.t0, v = this.of(a.actor), B = v && v.mrpB; if (!B || s < 0 || s > 9.6) return; const end = !(a.done && a.lastL < a.t0 + MRL.hit - 0.05), M = MR_MOON;
    // dark against the moon
    const dk = win(s, 1.2, MRL.rip, 0.16, 0.1); if (dk > 0) mrlSil(g, v, '#0c0a20', 0.72 * dk);
    const f1 = win(s, 0.4, 0.72, 0.15, 0.08), f2 = win(s, 1.75, MRL.rip, 0.35, 0.05), f3 = end ? win(s, 7.95, MRL.hit, 0.12, 0.02) : 0;
    if (f1 > 0) mrlFocus(g, t, v.x, v.y - 24, 120, 0.3 * f1, '#b8c8ec', 3); if (f2 > 0) mrlFocus(g, t, M.x + 24, M.y + 6, 105, 0.42 * f2, '#e8c888', 5); if (f3 > 0) mrlFocus(g, t, 252, 270, 190, 0.4 * f3, '#e8d8b0', 7);
    // the moon comes loose: two frames of ink
    const q = s - MRL.rip, O = mreMoonAt(a.t0 + MRL.rip - 0.001);
    if (q >= 0 && q < 0.045) { const n = q < 0.022, x = M.x + O.x, y = M.y + O.y; mrlFrame(g, x, y, n ? MRL_INK.k : MRL_INK.g, n ? MRL_INK.r : MRL_INK.k, 11 + n, h => { h.fillStyle = n ? MRL_INK.c : MRL_INK.r; h.beginPath(); h.arc(x, y, M.r * O.z, 0, TAU); h.fill(); mrlCres(h, B, 1.15, 8, MRL_INK.k); }, MRL_INK.k); }
    if (!end) return; const k = s - MRL.hit, c = { x: 250, y: 290 };
    // it lands: white on black, then black on gold
    if (k >= 0 && k < 0.04) { const n = k < 0.018; mrlFrame(g, c.x, c.y - 40, n ? MRL_INK.k : MRL_INK.g, n ? MRL_INK.r : MRL_INK.k, 17 + n, h => { mrlCres(h, B, mreMoonS(s) * 1.06, n ? 26 : 34, n ? '#ece0c0' : MRL_INK.r); }, n ? MRL_INK.c : MRL_INK.k); }
    // and the picture is in two halves, one slipped down past the other, until it closes up
    else if (k >= 0.04 && k < 0.5) {
      const z = 1 - smooth(clamp((k - 0.1) / 0.34, 0, 1)), d = 11 * z; if (d < 0.3) return; const C = g.canvas; cut = cut || document.createElement('canvas'); if (cut.width !== C.width || cut.height !== C.height) { cut.width = C.width; cut.height = C.height; } const x = cut.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(C, 0, 0);
      const T = g.getTransform(), sl = 0.3, X = y => c.x - 6 + (c.y - y) * sl, y0 = -LPAD, y1 = AH + LPAD, half = (r, dy) => { g.save(); g.beginPath(); g.moveTo(X(y0), y0); g.lineTo(X(y1), y1); g.lineTo(r ? AW + LPAD : -LPAD, y1); g.lineTo(r ? AW + LPAD : -LPAD, y0); g.closePath(); g.clip(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cut, -dy * sl * T.a, dy * T.a); g.restore(); };
      half(false, -d * 0.5); half(true, d * 0.5); g.save(); g.lineCap = 'butt'; for (const [w, cl, o] of [[5, MRL_INK.r, 0.9], [2.4, '#f0c878', 1], [1, '#fff4d8', 1]]) { g.globalAlpha = o; g.strokeStyle = cl; g.lineWidth = w * z; g.beginPath(); g.moveTo(X(y0), y0); g.lineTo(X(y1), y1); g.stroke(); } g.restore();
    }
  };
}

// ================================================================ HARVEST MOON AND ROUND THE FIELD, the same way (2026-12-19, the user: "better keep going")
// The camera, as Moon Scythe's: in on her as she gathers and where she hangs, out again so all of them are in it for each blow, a step in as it lands.
// [seconds, x, y, zoom, how much of it is ours, how far it is on her]. Made from where the blows are, since there is one for each who stands
{
  const path = a => {
    const B = a.blows.map(b => b.L - a.t0), Z = B[B.length - 1], P = [[0, 400, 190, 1.1, 0, 0]], hv = a.id === 'mrpHarvest';
    if (hv) P.push([0.12, 440, 230, 1.15, 1, 0.6], [0.55, 440, 230, 2, 1, 1], [0.93, 440, 230, 2.15, 1, 1], [1.2, 420, 160, 1.3, 1, 0.6], [1.5, 390, 150, 1.35, 1, 0.7], [2.1, 350, 84, 1.6, 1, 0.6], [2.36, 310, 178, 1.06, 1, 0], [B[0] - 0.06, 300, 184, 1.06, 1, 0]);
    else P.push([0.12, 440, 220, 1.15, 1, 0.6], [0.5, 440, 220, 1.85, 1, 0.9], [0.82, 440, 220, 1.95, 1, 0.9], [1.3, 350, 196, 1.12, 1, 0.3], [1.6, 300, 212, 1.2, 1, 0.2]);
    const n = a.mrpN || 0;
    B.forEach((L, i) => {
      const up = i + 1 < B.length ? B[i + 1] : 0, h = a.blows[i].tgt || a.target, big = hv && i !== 1;
      if (hv) { P.push([L + 0.05, lerp(252, h.x, 0.4), lerp(228, h.y - 30, 0.4), big ? 1.42 : 1.28, 1, 0]); if (up) P.push([L + 0.16, 262, 218, 1.3, 1, 0.1], [L + 0.44, 270, 196, 1.2, 1, 0.45], [up - 0.1, 270, 208, 1.1, 1, 0]); }
      else { P.push([L + 0.04, 262, 226, 1.34, 1, 0.14]); if (i === n - 1 && up) P.push([L + 0.26, 250, 222, 1.34, 1, 0.4], [L + 0.56, 240, 210, 1.5, 1, 0.6], [up - 0.14, 246, 222, 1.24, 1, 0]); else if (up) P.push([L + 0.3, 258, 220, 1.24, 1, 0.12], [up - 0.04, 258, 222, 1.24, 1, 0.08]); }
    });
    if (hv) P.push([Z + 0.3, 262, 220, 1.3, 1, 0.1], [Z + 0.85, 280, 210, 1.2, 1, 0.2], [Z + 1.35, 340, 200, 1.12, 1, 0.3], [Z + 1.95, 330, 190, 1.04, 0, 0]);
    else P.push([Z + 0.34, 250, 220, 1.5, 1, 0.7], [Z + 0.72, 310, 170, 1.2, 1, 0.6], [Z + 1.0, 400, 200, 1.35, 1, 0.8], [Z + 1.2, 420, 210, 1.5, 1, 0.85], [Z + 1.72, 400, 200, 1.1, 0, 0]);
    return P;
  };
  const cam3 = ART.reaper.cineCam;
  ART.reaper.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced' || !a.blows[0] || (a.id !== 'mrpHarvest' && a.id !== 'mrpRound')) return cam3.call(this, V, a, t, c);
    const P = a._mreP && a._mreN === a.blows.length ? a._mreP : (a._mreN = a.blows.length, a._mreP = path(a)), s = t - a.t0;
    let i = 1; while (i < P.length - 1 && P[i][0] < s) i++; const A = P[i - 1], B = P[i], k = smooth(clamp((s - A[0]) / Math.max(0.01, B[0] - A[0]), 0, 1)), n = j => lerp(A[j], B[j], k), w = n(4), f = n(5), v = V.of(a.actor), hx = v ? v.x - 6 : 0, hy = v ? v.y - 24 - ((v.p && v.p.air) || 0) : 0;
    return w <= 0 ? null : { x: lerp(c.x, lerp(n(1), hx, f), w), y: lerp(c.y, lerp(n(2), hy, f), w), z: lerp(c.z, n(3), w) };
  };
  // each time she leaves the ground: the air she moves, and the dust she leaves
  const fx2 = ART.reaper.actFx;
  ART.reaper.actFx = function (V, a, t, due, dir) {
    const r = fx2.call(this, V, a, t, due, dir), m = a.move, v = V.of(a.actor); if (!v || a.id === 'mrpLast' || !m.roll) return r;
    const go = (k, T, n) => { if (!due(k, T)) return; Sfx.play('mrpSwish', Math.max(0, T - t), { i: n % 3 }); Sfx.play('mrpStep', Math.max(0, T - t), { run: 1 }); Fx.kind('mrpDust', { x: v.x, y: v.y + 2, n: 5, r: 8, seed: 40 + n, t0: T, life: 0.6 }); };
    if (a.id === 'mrpRound') m.roll.forEach((R, i) => go('rl' + i, a.t0 + R[0], i)); a.blows.forEach((b, i) => { if (b.def.roll && a.id !== 'mrpDouble' && !(a.done && i >= a.bi - 1)) go('rb' + i, b.L + b.def.roll[0][0], i + 2); });
    if (a.done && (a.id === 'mrpHarvest' || a.id === 'mrpRise')) go('rh', a.lastL + (a.tailLate || 0) + m.rollHome[0][0], 9); return r;
  };
}

// ================================================================ the camera for the rest of her fight (2026-12-19, the user: "can we polish the whole fight now")
// The same rows: [seconds, x, y, zoom, how much of it is ours, how far it is on her]. One fighter struck: in on the two of them. A row: all
// of them in it at every blow. Then how she is found, and how she falls, which are no move of hers (View.camera)
{
  const at = (P, s, c, hx, hy) => { let i = 1; while (i < P.length - 1 && P[i][0] < s) i++; const A = P[i - 1], B = P[i], k = smooth(clamp((s - A[0]) / Math.max(0.01, B[0] - A[0]), 0, 1)), n = j => lerp(A[j], B[j], k), w = n(4), f = n(5); return w <= 0 ? null : { x: lerp(c.x, lerp(n(1), hx, f), w), y: lerp(c.y, lerp(n(2), hy, f), w), z: lerp(c.z, n(3), w) }; };
  const her = v => [v.x - 6, v.y - 24 - ((v.p && v.p.air) || 0)];
  const path = a => {
    const id = a.move.mrp, B = a.blows.map(b => b.L - a.t0), n = B.length, Z = B[n - 1] || 0, h = a.blows[0] ? a.blows[0].tgt || a.target : a.target, X = h.x + 34, Y = h.y - 36, P = [[0, 400, 200, 1.1, 0, 0]], L = B[0];
    const row = (z, zh, y) => B.forEach((T, i) => { if (!i) P.push([T - 0.12, 268, y, z, 1, 0.08]); P.push([T + 0.05, 264, y + 3, zh, 1, 0.1]); if (i < n - 1) P.push([B[i + 1] - 0.1, 268, y, z, 1, 0.08]); });
    if (id === 'sow') P.push([0.45, X + 70, Y, 1.4, 0.9, 0.5], [L - 0.1, X, Y, 1.55, 1, 0.1], [L + 0.05, X - 8, Y + 4, 1.72, 1, 0.1], [B[1] - 0.12, X, Y, 1.58, 1, 0.1], [B[1] + 0.05, X - 8, Y + 4, 1.8, 1, 0.1], [B[1] + 0.45, X, Y, 1.5, 1, 0.3], [B[1] + 1.2, 330, 200, 1.15, 0, 0]);
    else if (id === 'rise') P.push([0.4, 440, 230, 1.8, 1, 0.9], [0.62, 440, 230, 1.8, 1, 0.85], [1.15, X, Y, 1.45, 1, 0.4], [L - 0.1, X, Y, 1.55, 1, 0.1], [L + 0.05, X, Y, 1.75, 1, 0.1], [L + 0.4, X, Y - 40, 1.45, 1, 0.6], [L + 0.75, X, Y, 1.6, 1, 0.5], [L + 1.7, 330, 200, 1.15, 0, 0]);
    else if (id === 'double') P.push([0.4, 440, 230, 1.75, 1, 0.9], [0.6, 440, 230, 1.75, 1, 0.85], [L - 0.1, X, Y, 1.42, 1, 0.1], [L + 0.05, X - 20, Y, 1.55, 1, 0.1], [L + 0.38, X - 60, Y, 1.4, 1, 0.35], [B[1] - 0.08, X - 50, Y, 1.42, 1, 0.1], [B[1] + 0.05, X - 20, Y, 1.55, 1, 0.1], [B[1] + 0.36, X + 20, Y, 1.4, 1, 0.35], [Z - 0.3, X + 10, Y - 40, 1.42, 1, 0.5], [Z - 0.06, X, Y - 16, 1.4, 1, 0], [Z + 0.05, X - 4, Y, 1.85, 1, 0], [Z + 0.5, X, Y, 1.55, 1, 0.2], [Z + 1.4, 330, 200, 1.15, 0, 0]);
    else if (id === 'cast') { P.push([0.38, 440, 230, 1.85, 1, 0.95], [0.66, 440, 222, 1.85, 1, 0.85], [1.1, 330, 214, 1.35, 1, 0.4]); row(1.34, 1.42, 224); P.push([Z + 0.45, 280, 226, 1.3, 1, 0.3], [Z + 1.3, 330, 200, 1.15, 0, 0]); }
    else if (id === 'mill') { P.push([0.38, 440, 230, 1.7, 1, 0.9], [0.8, 360, 214, 1.4, 1, 0.5]); row(1.28, 1.4, 218); P.push([Z + 0.5, 280, 226, 1.3, 1, 0.3], [Z + 1.35, 330, 200, 1.15, 0, 0]); }
    else if (id === 'reap') { P.push([0.45, 400, 220, 1.35, 1, 0.6], [0.8, 330, 206, 1.12, 1, 0.1], [1.05, 330, 206, 1.14, 1, 0.1], [L - 0.28, h.x + 60, h.y - 40, 1.8, 1, 0.7]); row(1.24, 1.36, 222); P.push([Z + 0.45, 280, 226, 1.4, 1, 0.5], [Z + 0.72, 280, 226, 1.4, 1, 0.5], [Z + 1.6, 330, 200, 1.12, 0, 0]); }
    else if (id === 'moon') P.push([0.5, 440, 230, 1.95, 1, 1], [0.74, 440, 230, 2.05, 1, 1], [1.2, 430, 220, 1.7, 1, 0.8], [1.85, 400, 190, 1.45, 1, 0.5], [2.1, 400, 190, 1.5, 1, 0.5], [2.4, 356, 178, 1.05, 1, 0], [3.4, 356, 178, 1.02, 1, 0], [3.9, 350, 190, 1.04, 0, 0]);
    return P;
  };
  const cam4 = ART.reaper.cineCam;
  ART.reaper.cineCam = function (V, a, t, c) {
    if (Settings.motion === 'reduced' || !/^(sow|rise|double|cast|mill|reap|moon)$/.test(a.move.mrp) || (a.move.mrp !== 'moon' && !a.blows[0])) return cam4.call(this, V, a, t, c);
    const P = a._mreP && a._mreN === a.blows.length ? a._mreP : (a._mreN = a.blows.length, a._mreP = path(a)), v = V.of(a.actor); if (!v) return null; return at(P, t - a.t0, c, ...her(v));
  };
  const FOUND = [[0, 450, 240, 1.5, 1, 0.9], [1.4, 450, 240, 1.65, 1, 0.95], [2.3, 450, 240, 1.75, 1, 0.9], [2.66, 450, 240, 2.2, 1, 0.95], [2.95, 450, 240, 2.3, 1, 0.95], [3.2, 430, 230, 1.6, 1, 0.8], [3.5, 430, 230, 1.6, 1, 0.8], [3.95, 350, 200, 1.1, 0, 0]],
    FELL = [[0, 430, 250, 1.5, 0, 0.6], [0.35, 430, 250, 1.6, 1, 0.6], [1.0, 430, 226, 1.5, 1, 0.5], [1.5, 430, 244, 1.75, 1, 0.4], [1.62, 430, 248, 1.9, 1, 0.4], [3.0, 436, 254, 2.15, 1, 0.5], [4.2, 400, 230, 1.3, 1, 0.3], [4.9, 320, 180, 1, 0, 0]], c0 = View.camera;
  View.camera = function (t) {
    const c = c0.call(this, t), F = this.F, B = c && F && Settings.motion !== 'reduced' && mrpOf(F), v = B && this.of(B); if (!v) return c;
    const s = F.arrive && F.arrive[B.id] != null ? t - F.arrive[B.id] : -1, f = B.down && v.fallT != null && t >= v.fallT ? t - Math.max(v.fallT, v.fallFromT === v.fallT ? v.fallShownT : v.fallT) : -1;
    const r = s >= -1 && s < 3.95 && F.arrive ? at(FOUND, Math.max(0, s), c, ...her(v)) : f >= 0 && f < 4.9 ? at(FELL, f, c, ...her(v)) : null; if (!r || (s < 0 && f < 0)) return c;
    const hw = AW / 2 / r.z, hh = AH / 2 / r.z; return { z: r.z, x: clamp(r.x, hw - LPAD / APX, AW - hw + LPAD / APX), y: clamp(r.y, hh - LPAD / APX, AH - hh + LPAD / APX) };
  };
}
