'use strict';
// THE SAINT, HER EYES OPEN (moves and rule: saint-moves.js; The Full Moon: saint-full.js). Once the band is off, a moon as wide as the stage
// stands behind her and stays. Every move after that is done with it: it is an eye, it comes apart into five, it rolls (saiSky: what it is
// doing now). Moonfall is her blade's own.

Object.assign(SAI_POSES, (() => {
  const A = (...o) => Object.assign({}, SAI_BASE, ...o), off = { mn: 0 }, out = { mn: 0, mt: 0.03, mq: 0.998 }, P = {};
  // MOONFALL: up it goes; a hand over them, flat; the hand lifts; and drops
  P.mfU = A(off, { lHx: 11, lHy: -86, la: -88, rHx: -14, rHy: -40, ra: 120, tip: -14, lean: -3, cl: 3 }); P.mfP = A(off, { lHx: 26, lHy: -62, la: 4, ls: -1, rHx: -14, rHy: -40, ra: 120, tip: -2, lean: 1, cl: 1 });
  P.mfG = A(P.mfP, { lHx: 22, lHy: -76, la: -24, lf: 0.2, tip: -10, lean: -2, cl: -1 }); P.mfD = A(off, { lHx: 25, lHy: -34, la: 66, ls: -1, rHx: -20, rHy: -44, ra: 150, tip: 16, lean: 6, drop: 5, ff: 14, fb: -9, cl: 10 }); P.mfR = A(off, { lHx: 18, lHy: -44, la: 20, tip: 6, cl: 1 });
  // LOOK AT ME: a hand over her own eyes, and off them. Then left hand, right hand
  P.lkC = A({ lHx: 11, lHy: -67, la: -140, lf: 0, rHx: -15, rHy: -42, ra: 130, tip: 12, lean: 1 }); P.lkO = A({ lHx: 26, lHy: -66, la: -24, lf: 0, rHx: -17, rHy: -42, ra: 140, tip: -8, lean: -1, cl: 5 });
  P.lkA0 = A({ lHx: 14, lHy: -76, la: -70, rHx: -20, rHy: -46, ra: 160, tip: -8, lean: -3 }); P.lkA = A({ lHx: 28, lHy: -50, la: 14, lf: 0, rHx: -20, rHy: -44, ra: 160, tip: 6, lean: 3, cl: 7 }); P.lkB0 = A({ rHx: -16, rHy: -78, ra: -70, lHx: 20, lHy: -48, la: 10, tip: -6, lean: 2 }); P.lkB = A({ rHx: 16, rHy: -52, ra: -4, rf: 0, lHx: 14, lHy: -40, la: 60, tip: 8, lean: 4, cl: -6 });
  // FIVE MOONS: both hands from the hips to the sky, and then they fall by turns
  P.fvD = A({ lHx: 14, lHy: -36, la: 60, rHx: -14, rHy: -36, ra: 120, tip: 14, lean: 2, drop: 2 }); P.fvU = A({ lHx: 21, lHy: -80, la: -58, lf: 0, rHx: -23, rHy: -80, ra: -122, rf: 0, tip: -18, lean: -4, cl: 5 });
  P.fvA0 = A(P.fvU, { lHx: 15, lHy: -84, la: -80, tip: -12 }); P.fvA = A(P.fvU, { lHx: 27, lHy: -46, la: 30, tip: 6, lean: 3, cl: 7 }); P.fvB0 = A(P.fvU, { rHx: -14, rHy: -84, ra: -100, tip: -12 }); P.fvB = A(P.fvU, { rHx: -29, rHy: -46, ra: 150, tip: 4, lean: -2, cl: -5 });
  return P;
})());

// ---------------------------------------------------------------- the moon itself, painted once: seas, craters, and a dark limb. R its size, ph how full (lit
// from its left), sh how deep its tones are
const SAI_MT = ['#f4e2cc', '#e0c6ae', '#c8a894', '#ac8c80', '#8e706c', '#70565c', '#54404c', '#3a2c3c'], SAI_BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const saiNoise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j); return lerp(lerp(hash2(i, j, s), hash2(i + 1, j, s), u), lerp(hash2(i, j + 1, s), hash2(i + 1, j + 1, s), u), v); };
function saiMoonImg(R, ph = 1, sh = 0) {
  const C = saiMoonImg.C || (saiMoonImg.C = {}), key = R + '|' + ph + '|' + sh, o = C[key] || (C[key] = saiMoonJob(R, ph, sh)); while (!o.done) o.done = o.gen.next().done; return o.c;
}
const saiMoonSoon = (R, ph = 1, sh = 0) => { const C = saiMoonImg.C || (saiMoonImg.C = {}), key = R + '|' + ph + '|' + sh; if (C[key]) return; const o = C[key] = saiMoonJob(R, ph, sh); saiJobs.add((function* () { while (!o.done) { o.done = o.gen.next().done; yield; } })()); };
function saiMoonJob(R, ph, sh) {
  const n = 2 * R + 1, c = saiCanvas(n, n), P = SAI_MT.map(hexRGB), D = [...hexRGB('#0e0c1e'), 215], D4 = [...P[4], 215], cr = []; for (let i = 0; i < 34; i++) { const a = hash2(i, 1, 41) * TAU, d = Math.sqrt(hash2(i, 2, 41)) * 0.9; cr.push([Math.cos(a) * d, Math.sin(a) * d, 0.025 + 0.085 * Math.pow(hash2(i, 3, 41), 2.4)]); } if (R > 150) for (let i = 0; i < 60; i++) { const a = hash2(i, 5, 41) * TAU, d = Math.sqrt(hash2(i, 6, 41)) * 0.95; cr.push([Math.cos(a) * d, Math.sin(a) * d, 0.008 + 0.02 * hash2(i, 7, 41)]); }
  const px = (x, y) => {
    const X = (x - R) / R, Y = (y - R) / R, d = Math.hypot(X, Y); if (d > 1) return null; const w = Math.sqrt(1 - Y * Y); if (ph < 1 && X >= w * (2 * ph - 1)) return d > 1 - 1.4 / R ? D4 : D;
    const z = Math.sqrt(Math.max(0, 1 - d * d)), sx = X / (0.55 + 0.45 * z), sy = Y / (0.55 + 0.45 * z); let t = 1.5 + sh + 1.6 * Math.pow(d, 5) + 0.9 * (saiNoise(sx * 9 + 30, sy * 9 + 30, 5) - 0.5) + 0.3 * (X + Y); if (R > 150) t += 0.7 * (saiNoise(sx * 30 + 9, sy * 30 + 4, 7) - 0.5); const m = saiNoise(sx * 2.3 + 11.4, sy * 2.3 + 6.2, 3) * 0.7 + saiNoise(sx * 5 + 3, sy * 5 + 8, 4) * 0.3; t += 1.9 * smooth(clamp((m - 0.5) / 0.16, 0, 1));
    for (const [a, b, r] of cr) { const dx = X - a, dy = Y - b; if (dx > 1.25 * r || dx < -1.25 * r || dy > 1.25 * r || dy < -1.25 * r) continue; const e = Math.hypot(dx, dy) / r; if (e < 1.25) { const l = (dx + dy) / r; t += e < 0.9 ? 0.8 - 0.9 * l : -0.9 * l * (1.25 - e) / 0.35; } }
    if (d > 1 - 1.6 / R) t = 0; if (ph < 1) t += 2.2 * smooth(clamp(1 - (w * (2 * ph - 1) - X) / 0.22, 0, 1)); return P[clamp(Math.floor(t + SAI_BAY[(y & 3) * 4 + (x & 3)] / 16), 0, 7)];
  };
  return { c, done: false, gen: saiPaintRows(c, n, n, px) };
}
// the dark side of it, over the whole picture: k 0 new .. 1 full, lit from its left
function saiPhaseOver(q, x, y, R, k, al = 0.95) { if (k >= 0.999) return; x = Math.round(x); y = Math.round(y); q.save(); for (let j = -R; j <= R; j++) { const w = Math.sqrt(Math.max(0, R * R - j * j)), a = Math.round(w * (2 * k - 1)), b = Math.round(w); if (b <= a) continue; q.globalAlpha = al; q.fillStyle = '#0b0918'; q.fillRect(x + a, y + j, b - a, 1); const n = Math.min(Math.round(R * 0.11), a + b); for (let i = 1; i < n; i++) if (SAI_BAY[((y + j) & 3) * 4 + ((x + a - i) & 3)] / 16 > i / n) q.fillRect(x + a - i, y + j, 1, 1); q.globalAlpha = 1; q.fillStyle = SAI_MT[4]; q.fillRect(x + b - 1, y + j, 1, 1); } q.restore(); }

// ---------------------------------------------------------------- what it is doing: { x, y, r, al, lid (1 a whole moon .. 0 shut), eye, gx gy where it looks, white }
const SAI_SKY = { x: 432, y: 128, r: 112, floor: 194 };
function saiSky(t) {
  const V = View, F = V.F; if (!F) return null; const a = F.act, u = F.units.find(saiIs); if (!u || (u.down && !V.saiFell)) return null; const me = a && a.actor === u ? a : null, T = me ? V.dispTime(a, t) : t; if (!u.saiOpen && !(me && me.id === 'saiEyes')) return null;
  const S = { x: SAI_SKY.x, y: SAI_SKY.y + 2 * Math.sin(t * 0.3), r: SAI_SKY.r, al: 1, lid: 1, eye: 0, gx: 0, gy: 0, white: 0, T, a: me }; if (!me) return S; const t0 = me.t0, B = me.blows, E = B.length ? (me.done ? me.lastL + (me.tailLate || 0) : B[B.length - 1].L) : 0;
  if (me.id === 'saiEyes') S.al = T < t0 + SEY.wide - 0.4 ? 0 : 1;
  else if (me.id === 'saiMoon') S.al = 1 - 0.62 * saiS(T, t0 + 0.4, t0 + 1.1) * (1 - saiS(T, E + 0.6, E + 1.4));
  else if (me.id === 'saiLook') {
    S.lid = T < t0 + 1.05 ? 1 - saiS(T, t0 + 0.5, t0 + 0.85) : T < E + 0.95 ? 0.64 * easeOut(saiU(T, t0 + 1.12, t0 + 1.42)) * (1 - saiS(T, E + 0.6, E + 0.9)) : saiS(T, E + 1, E + 1.5); S.eye = T > t0 + 1 && T < E + 0.95 ? 1 : 0; S.y -= 14 * saiS(T, t0 + 0.5, t0 + 0.85) * (1 - saiS(T, E + 1, E + 1.5));
    const at = b => { const w = b.tgt || me.target; return { x: clamp((w.x - S.x) / 260, -1, 1) * S.r * 0.4, y: clamp((w.y - 20 - S.y) / 160, -1, 1) * S.r * 0.2 }; }; let g = { x: 0, y: 0 }; for (const b of B) { const k = saiU(T, b.L - 0.4, b.L - 0.27), q = at(b); g = { x: lerp(g.x, q.x, smooth(k)), y: lerp(g.y, q.y, smooth(k)) }; } const z = saiS(T, E + 0.35, E + 0.6); S.gx = g.x * (1 - z); S.gy = g.y * (1 - z);
    S.tight = Math.max(0, ...B.map(b => saiU(T, b.L - 0.3, b.L - 0.02) * (1 - saiU(T, b.L, b.L + 0.2))));
  } else if (me.id === 'saiFive') S.al = 1 - saiS(T, t0 + 0.55, t0 + 0.9) * (1 - saiS(T, E + 0.7, E + 1.4)); else if (SAI_SKYS[me.id]) SAI_SKYS[me.id](S, me, T, t0);
  return S;
}
function saiSkyDraw(q, t) {
  const S = saiSky(t); if (!S) return; if (S.draw) { S.draw(q, t); return; } if (S.hole > 0) saiHole(q, SAI_SKY.x, SAI_SKY.y, SAI_SKY.r, S.hole, t); if (S.al <= 0.01) return; const R = Math.round(S.r), im = saiMoonImg(R, 1, S.lid < 0.7 ? 0.1 : 1.1), x = Math.round(S.x), y = Math.round(S.y), top = y - R; q.save(); q.beginPath(); q.rect(-120, -120, 900, 120 + SAI_SKY.floor); q.clip(); q.globalAlpha = S.al;
  if (S.lid >= 0.995) { q.drawImage(im, x - R, top); if (S.ph != null) saiPhaseOver(q, x, y, R, S.ph, 0.93); if (S.flash > 0.02) { q.globalAlpha = 0.6 * S.flash; q.fillStyle = '#fff4d4'; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); q.globalAlpha = 1; } if (S.over) S.over(q); } else {
    // an eye: the lids close over it from above and below, meeting a little under the middle
    if (S.lid > 0.01) for (let i = -R; i <= R; i++) { const c = 1 - Math.pow(Math.abs(i) / (R + 1), 2), h = Math.round(S.lid < 0.7 ? R * S.lid * c : lerp(R * S.lid * c, Math.sqrt(Math.max(0, R * R - i * i)), (S.lid - 0.7) / 0.3)); if (h < 1) continue; q.drawImage(im, i + R, R - h, 1, 2 * h, x + i, y - h, 1, 2 * h); }
    if (S.eye && S.lid > 0.05) saiIris(q, x, y, R, S, t);
    const n = 2 * R; for (let i = -R; i <= R; i++) { const c = 1 - Math.pow(Math.abs(i) / (R + 1), 2), h = Math.round(R * S.lid * c * (S.lid < 0.7 ? 1 : 1)); if (S.lid < 0.7) { saiPx(q, x + i, y - h - 1, Math.abs(i) < R * 0.9 ? SAX[1] : SAX[3], 1, 2); saiPx(q, x + i, y + h, SAX[3], 1, 1); } }
  }
  q.globalAlpha = 1; q.restore();
  // its light on the floor: broken lines under it, drifting
  const k = S.al * clamp((SAI_SKY.floor + 40 - (y - R)) / R, 0, 1) * (S.lid < 0.995 ? 0.3 + 0.5 * S.lid : 1); for (let i = 0; i < 74; i++) { const z = j => hash2(i, j, 77), d = z(1), Y = SAI_SKY.floor + 3 + d * d * 128, w = (4 + 22 * z(2)) * (1 - 0.3 * d), X = S.x + (z(3) - 0.5) * 2 * (R * (1 - 0.62 * d)), f = 0.5 + 0.5 * Math.sin(t * (0.5 + z(4)) + i); if (f * k < 0.18) continue; q.globalAlpha = 0.34 * k * f * (1 - 0.6 * d); saiPx(q, X - w / 2, Y, SAX[2], w, 1); } q.globalAlpha = 1;
}
// its iris: wine and gold, spokes in it, and a pupil that is a slit. It draws thin before it cuts
function saiIris(q, x, y, R, S, t) {
  const r = R * 0.5, cx = x + S.gx, cy = y + S.gy; for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) {
    const d = Math.hypot(i, j) / r; if (d > 1) continue; const X = Math.round(cx + i) - x, Y = Math.round(cy + j) - y, c = 1 - Math.pow(Math.abs(X) / (R + 1), 2); if (Math.abs(Y) >= R * S.lid * c) continue;
    const a = Math.atan2(j, i), sp = Math.sin(a * 23 + 3 * Math.sin(a * 5)) * 0.5 + 0.5, pw = r * lerp(0.2, 0.07, S.tight || 0) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(j) / (r * 0.86), 2)), 0.7); let C; if (Math.abs(i) < pw) C = '#05040c'; else if (Math.abs(i) < pw + 1.5) C = SAX[2]; else if (d > 0.93) C = '#14060f'; else { const z = d * 4.2 + sp * 1.3 - (j < 0 ? 0 : 0.5) + SAI_BAY[(j & 3) * 4 + (i & 3)] / 16; C = ['#f0c070', '#d08a44', '#a85440', '#7a2440', '#4a1230', '#2a0a20'][clamp(Math.floor(z), 0, 5)]; }
    saiPx(q, x + X, y + Y, C);
  } saiPx(q, cx - r * 0.42, cy - r * 0.46, SAX[0], 5, 4); saiPx(q, cx - r * 0.3, cy - r * 0.3, SAX[1], 2, 2);
}

// ---------------------------------------------------------------- pieces
// a light lying on the floor, drawing in on one spot
FX_KINDS.saiSpot = (q, e, u, dt) => { const T = e.t0 + dt, k = saiU(T, e.t0, e.L), R = lerp(54, 17, smooth(k)), al = saiU(T, e.t0, e.t0 + 0.5) * (1 - saiU(T, e.L, e.L + 0.1)), x = Math.round(e.x), y = Math.round(e.y); for (let j = -Math.ceil(R * 0.32); j <= R * 0.32; j++) for (let i = -Math.ceil(R); i <= R; i++) { const d = Math.hypot(i / R, j / (R * 0.32)); if (d > 1 || ((i + j) & 1 && d > 0.6) || al * (0.35 + 0.65 * k) * (1.1 - d * 0.7) < (SAI_BAY[(j & 3) * 4 + (i & 3)] + 2) / 20) continue; saiPx(q, x + i, y + j, SAX[d < 0.5 ? 3 : 4]); } }; FX_FLOOR.add('saiSpot');
// the floor, split from one spot: light in the cracks, going out from the ends
FX_KINDS.saiCrack = (q, e, u, dt) => { for (let i = 0; i < (e.n || 9); i++) { const z = j => hash2(i, j, e.seed), L = e.R * (0.5 + 0.5 * z(1)), a0 = (i + 0.6 * z(2)) / (e.n || 9) * TAU, g = clamp(dt / 0.09, 0, 1), keep = 1 - clamp((dt - 0.35) / (e.life - 0.35), 0, 1); let x = e.x, y = e.y, a = a0; for (let s = 0; s < L * g * (0.25 + 0.75 * keep); s++) { if (s % 7 === 6) a = a0 + (hash2(i, s, e.seed) - 0.5) * 1.5; x += Math.cos(a); y += Math.sin(a) * 0.4; const c = dt * 3.2 + s / L * 2; saiPx(q, x, y, saiHex(c), s < L * 0.35 ? 2 : 1, 1); if (s < L * 0.5) saiPx(q, x, y + 1, '#05040c'); } } }; FX_FLOOR.add('saiCrack');
// cut by a look: the slit of its pupil, standing where they are. Open, black, rimmed with light; it shuts, and the line it leaves breaks up
FX_KINDS.saiGazeF = (q, e, u, dt) => { const H = e.H * (1 - 0.3 * u); for (let j = -H; j <= H; j++) if (hash2(Math.round(j), 5, e.seed) > u * u) saiPx(q, e.x + j * (e.an || 0), e.y + j, SAX[0], u < 0.4 && Math.abs(j) < H * 0.6 ? 2 : 1, 1); };
FX_FLOOR.add('saiGaze');
FX_KINDS.saiGaze = (q, e, u, dt) => { const H = e.H, o = dt < 0.05 ? dt / 0.05 : Math.pow(1 - clamp((dt - 0.1) / 0.2, 0, 1), 1.6), W = e.W * o, x0 = Math.round(e.x), k = clamp((dt - 0.26) / (e.life - 0.26), 0, 1), an = e.an || 0; for (let j = -H; j <= H; j++) { const c = 1 - (j / H) * (j / H), w = W * Math.pow(c, 1.3), sx = Math.round(x0 + j * an), y = Math.round(e.y + j); if (w > 1) { saiPx(q, sx - w - 2, y, SAX[0], 2 * w + 4, 1); saiPx(q, sx - w - 3, y, SAX[2], 1); saiPx(q, sx + w + 2, y, SAX[2], 1); saiPx(q, sx - w, y, '#05040c', 2 * w, 1); if (w > 5 && (j & 1)) { saiPx(q, sx - w, y, '#4a1230', 2, 1); saiPx(q, sx + w - 2, y, '#4a1230', 2, 1); } } else if (hash2(j, 3, e.seed) > k) saiPx(q, sx - (c > 0.5 ? 1 : 0), y, saiHex(k * 4.4), c > 0.5 ? 2 : 1, 1); } };
// five small moons: from the big one to their places; lit one at a time; and down
const SAI_F5 = [[78, 100], [196, 72], [320, 60], [444, 72], [562, 100]];
// (2026-12-16: each moon is drawn on them for the frame they are hit: it went at L, 50-90 px short, so it never touched)
const saiFiveHit = (P, w) => { const X = P[0] - w.x, Y = P[1] - w.y + 24, d = Math.hypot(X, Y) || 1; return { x: w.x + X / d * 19, y: w.y - 24 + Y / d * 21 }; };          // (where the middle of it is as its edge touches them)
function saiFiveAt(a, i, T) {
  const j = a.saiOrd.indexOf(i), b = a.blows[j], t0 = a.t0, go = t0 + 0.62 + 0.05 * i, lit = t0 + 1.5 + 0.24 * j, P = SAI_F5[i], k = easeOut(saiU(T, go, go + 0.6)); if (T < go || !b) return null; let x = lerp(SAI_SKY.x, P[0], k), y = lerp(SAI_SKY.y, P[1], k) - 20 * Math.sin(Math.PI * k) + 2 * Math.sin(T * 1.3 + i * 2), w = b.tgt, f = 0;
  const L = b.L; if (w && T > L - 0.5) { y -= 9 * smooth(saiU(T, L - 0.5, L - 0.22)); f = Math.pow(saiU(T, L - 0.22, L), 1.6); const E = saiFiveHit(P, w); x = lerp(x, E.x, f); y = lerp(y, E.y, f); } return { x, y, f, lit: T > lit, on: saiU(T, lit, lit + 0.16), L, j, b, r: 21 };
}
// what something round and quick leaves behind it: lines off its back edge, longest in the middle, breaking up
function saiStreaks(q, x, y, r, dx, dy, len, seed) { const n = Math.round(r * 0.8); for (let i = 0; i <= n; i++) { const o = (i / n * 2 - 1) * r * 0.97, b = Math.sqrt(Math.max(0, r * r - o * o)), h = hash2(i, 1, seed), L = len * (0.25 + 0.75 * h * h) * (0.4 + 0.6 * b / r); for (let s = 0; s < L; s += 1) { const k = s / L; if (k > 0.5 && hash2(i, s >> 1, seed + 2) < (k - 0.5) * 1.9) continue; saiPx(q, x - dx * (b + s) - dy * o, y - dy * (b + s) + dx * o, saiHex(1.3 + k * 3.6 + (h < 0.5 ? 0.9 : 0)), 1, 1); } } }
FX_KINDS.saiMoons = (q, e, u, dt) => {
  const a = e.a, T = saiDT(e, dt), cut = a.done && a.bi < a.blows.length, end = a.lastL + (a.tailLate || 0); for (let i = 0; i < 5; i++) {
    const M = saiFiveAt(a, i, T); if (!M || (T >= M.L + 0.04 && !(cut && M.j >= a.bi))) continue; const gone = cut && M.j >= a.bi ? 1 - saiU(T, end, end + 0.4) : 1; if (gone <= 0) continue; const im = saiMoonImg(21, i / 4, 0.3), x = Math.round(M.x - 21), y = Math.round(M.y - 21);
    if (M.f > 0) { const O = saiFiveAt(a, i, T - 0.05) || M, g = Math.hypot(M.x - O.x, M.y - O.y); if (g > 1) saiStreaks(q, M.x, M.y, 20, (M.x - O.x) / g, (M.y - O.y) / g, Math.min(120, g * 1.9), i + 3); }
    q.globalAlpha = gone * (M.lit ? 1 : 0.55); q.drawImage(im, x, y); q.globalAlpha = 1; const on = M.on; if (M.lit) saiRimPx(q, { x: M.x, y: M.y, r: 22 + 3 * Math.sin(Math.PI * on) * (on < 1 ? 1 : 0), open: 0, mt: 0.02, mq: 0.99, sx: 1, sy: 1 }, SAX[on < 1 ? 0 : 1], gone, 2); else saiRimPx(q, { x: M.x, y: M.y, r: 22, open: 0, mt: 0.02, mq: 0.99, sx: 1, sy: 1 }, SAX[4], gone * 0.8);
    // (as it lights, a thread from it to the one it has seen)
    const h = T - (a.t0 + 1.5 + 0.24 * M.j); if (h > 0 && h < 0.5 && M.b.tgt) { const w = M.b.tgt, n = 90; for (let s = 0; s < n; s += 2) { const k = s / n; if (k > h / 0.14 || hash2(s, i, 3) < (h - 0.15) / 0.35) continue; saiPx(q, lerp(M.x, w.x, k), lerp(M.y + 22, w.y - 24, k), saiHex(0.6 + h * 5)); } }
  }
};
// and one of them broken on somebody: pieces of its face
FX_KINDS.saiShards = (q, e, u, dt) => {
  const im = saiMoonImg(21, 1, 0.9), n = 8, m = 26, g = (1 - Math.exp(-dt * 5)) / 5, al = 1 - clamp((u - 0.55) / 0.45, 0, 1), D = Math.hypot(e.dx, e.dy) || 1, ux = e.dx / D, uy = e.dy / D; q.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, e.seed), a0 = (i + 0.5 * z(1)) / n * TAU, a1 = (i + 1 + 0.5 * hash2((i + 1) % n, 1, e.seed)) / n * TAU, am = (a0 + a1) / 2, k = 1 - 0.55 * u, v = 90 + 110 * z(2), o = Math.cos(am) * ux + Math.sin(am) * uy;          // (what was going at them stops; it goes out to the sides and back)
    const x = e.x + (Math.cos(am) - ux * Math.max(0, o) * 0.9) * v * g, y = Math.min(e.fy + 6, e.y + (Math.sin(am) - uy * Math.max(0, o) * 0.9) * v * g - 20 * dt + 190 * dt * dt), cx = Math.cos(am) * 12, cy = Math.sin(am) * 12;
    q.save(); q.globalAlpha = al; q.translate(Math.round(x), Math.round(y)); q.rotate(Math.round((z(3) - 0.5) * 7 * dt * 10) / 10); q.scale(k, k); q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a0) * m, Math.sin(a0) * m); q.lineTo(Math.cos(a1) * m, Math.sin(a1) * m); q.closePath(); q.clip(); q.drawImage(im, -21, -21); if (u < 0.12) { q.globalAlpha = al * (1 - u / 0.12); q.fillStyle = SAX[0]; q.fillRect(-22, -22, 44, 44); } q.restore();
  }
}; FX_FLOOR.add('saiShards');
// Moonfall: up out of sight; down over them, point first; still; a little up; and down (2026-12-23: over the heads of whoever stands behind them
// too: over Simon it hung round Sophie, as if it were for her)
function saiHangAt(a, T) { const b = a.blows[0], L = b.L, w = a.target, u = a.actor, t0 = a.t0; if (T < t0 + 0.8) { const H = saiRest(a), k = saiU(T, t0 + 0.3, t0 + 0.62); return k >= 1 ? null : Object.assign({}, H, { y: H.y - 330 * k * k, open: H.open + 70 * k * View.dirOf(u) }); } if (T < t0 + 0.95) return null; const k = easeOut(saiU(T, t0 + 0.95, t0 + 1.85)), hy = View.F.living('hero').reduce((m, h) => (h !== w && !h.off && h.y < w.y && Math.abs(h.x - w.x) < 70 ? Math.min(m, h.y - 88) : m), w.y - 116), g = smooth(saiU(T, L - 0.44, L - 0.12)), f = Math.pow(saiU(T, L - 0.1, L), 1.6); let y = lerp(w.y - 330, hy, k) - 20 * g, sw = (1 - g) * 4 * Math.sin((T - t0) * 1.5) * k; y = lerp(y, w.y - 28, f); const sh = T > L ? 2.2 * Math.sin((T - L) * 70) * Math.exp(-(T - L) * 9) : 0; return { x: w.x + sh, y, r: 42, open: 16 + sw, mt: 0.3, mq: 0.95, sx: 1, sy: 1 }; }

// ---------------------------------------------------------------- what happens when
{
  const af = ART.saint.actFx; ART.saint.actFx = function (V, a, t, due, dir) {
    af.apply(this, arguments); const id = a.id, T0 = a.t0, u = a.actor, B = a.blows, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, T - t, o), sd = k => Math.floor(T0 * 31 + k * 13) & 127, tl = a.lastL + (a.tailLate || 0);
    const light = (x, y, r, t1, life, al) => V.lights.push({ x, y, r: r * 0.62, col: SAI_LT, a: al * 0.42, t0: t1, life }), shake = (t1, amp, len) => { V.shake = { t0: t1, amp, dir, len }; }, hit = b => { const v = V.of(b.tgt || a.target); return v ? { x: v.u.x, y: v.u.y - 24, fy: v.u.y } : null; }, wax = T => { if (due('wx', T)) play('saiWax', T); };
    if (id === 'saiMoon') {
      const b = B[0], c = hit(b), L = b.L; if (due('up', T0 + 0.3)) { for (const back of [0, 1]) Fx.kind(back ? 'saiBladeB' : 'saiBlade', { a, at: T => (T >= L === !!back ? saiHangAt(a, T) : null), n: back ? 0 : 6, t0: T0 + 0.3, T1: L + 0.95, al: T => (a.done && a.bi < 1 ? 1 - saiU(T, tl, tl + 0.3) : 1 - saiU(T, L + 0.6, L + 0.95)), clip: () => (View.dispTime(a, t) > T0 + 0.8 ? a.target.y + 3 : null), life: L + 1.5 - T0 }); play('saiLeap', T0 + 0.3, { i: 1 }); }
      if (c && due('sp', T0 + 1)) { Fx.kind('saiSpot', { x: c.x, y: c.fy + 1, L, t0: T0 + 1, life: L + 0.2 - T0 - 1 }); play('saiHush', T0 + 1, { dur: L - T0 - 1.1 }); play('saiBell', T0 + 1.85, { i: 0, soft: true }); }
      if (due('gt', L - 0.44)) { const s = V.dirOf(u); play('saiClose', L - 0.46); Fx.kind('saiGlint', { x: u.x + s * 10, y: u.y - 70, r: 15, t0: L - 0.44, life: 0.32 }); }
      if (c && live(0) && due('h', L)) { Fx.kind('saiCrack', { x: c.x, y: c.fy + 2, R: 92, n: 11, t0: L, life: 1.7, seed: sd(2) }); Fx.kind('saiCut', { x: c.x, y: c.y - 6, R: 60, w: 0.16, open: 16, an: -Math.PI / 2, n: 46, t0: L, life: 0.6, seed: sd(3), ground: c.fy + 2 }); Fx.kind('saiMotes', { x: c.x, y: c.fy, w: 60, h: 6, n: 70, sp: 150, up: 130, hit: c, t0: L, life: 1.2, seed: sd(4) }); light(c.x, c.y, 200, L, 0.34, 0.45); shake(L, 9, 0.45); for (const d of [-1, 1]) Fx.dust({ x: c.x, y: c.fy, dir: d, n: 7, t0: L }); play('saiCutS', L, { big: true }); play('saiTread', L); }
      if (c && live(0) && due('ds', L + 0.62)) Fx.kind('saiMotes', { hit: c, x: c.x - 10, y: c.fy - 36, w: 50, h: 70, n: 46, sp: 30, up: 40, t0: L + 0.62, life: 1, seed: sd(5) }); if (a.done) wax(tl + 1.14);
    }
    if (id === 'saiLook') {
      const L0 = T0 + 1.12; if (due('sh', T0 + 0.5)) play('saiLid', T0 + 0.5); if (due('op', L0)) { play('saiEyeS', L0); play('saiStill', L0, { dur: B[B.length - 1].L - L0 + 0.5 }); }
      B.forEach((b, i) => { const c = hit(b), L = b.L; if (!live(i) || !c) return; if (due('lk' + i, L - 0.4)) play('saiTurnEye', L - 0.4, { i }); if (due('h' + i, L)) { Fx.kind('saiGaze', { x: c.x, y: c.y - 6, H: 60, W: 24, an: (i % 2 ? 1 : -1) * 0.12, t0: L, life: 0.6, seed: sd(i) }); Fx.kind('saiGazeF', { x: c.x, y: c.y - 6, H: 60, an: (i % 2 ? 1 : -1) * 0.12, t0: L, life: 0.09, seed: sd(i) }); Fx.kind('saiMotes', { hit: c, x: c.x, y: c.y, w: 8, h: 70, n: 26, sp: 190, t0: L, life: 0.5, seed: sd(i + 5) }); light(c.x, c.y, 110, L, 0.2, 0.5); shake(L, 3.4 + 0.5 * i, 0.2); play('saiCutS', L, { i, big: i === B.length - 1 }); } });
      if (a.done && due('cl', tl + 0.6)) play('saiLid', tl + 0.6);
    }
    if (id === 'saiFive') {
      if (due('go', T0 + 0.6)) { Fx.kind('saiMoons', { a, t0: T0 + 0.6, life: B[B.length - 1].L + 1.2 - T0 }); play('saiTurn', T0 + 0.5); play('saiLift', T0 + 0.7); }
      B.forEach((b, j) => { const lit = T0 + 1.5 + 0.24 * j, P = SAI_F5[a.saiOrd[j]], c = hit(b), L = b.L; if (due('li' + j, lit)) { play('saiBell', lit, { i: j }); light(P[0], P[1], 60, lit, 0.4, 0.4); } if (!live(j) || !c) return; if (due('fl' + j, L - 0.24)) play('saiWhoom', L - 0.24, { i: j });
        if (due('h' + j, L)) { { const E = saiFiveHit(P, { x: c.x, y: c.fy }); Fx.kind('saiShards', { x: E.x, y: E.y, dx: c.x - E.x, dy: c.y - E.y, fy: c.fy, ph: a.saiOrd[j] / 4, t0: L, life: 0.8, seed: sd(j) }); } Fx.kind('saiCut', { x: c.x, y: c.y, R: 34, w: 0.34, open: Math.atan2(P[1] - c.y, P[0] - c.x) / D2R, n: 18, t0: L, life: 0.42, seed: sd(j + 5), ground: c.fy + 2 }); light(c.x, c.y, 120, L, 0.22, 0.5); shake(L, 3.4 + 0.5 * j, 0.2); for (const d of [-1, 1]) Fx.dust({ x: c.x, y: c.fy, dir: d, n: 3, t0: L }); play('saiCutS', L, { i: j, big: j === 4 }); play('saiBell', L, { i: j }); } });
    }
  };
  const win = (s, p, b, i, o) => smooth(clamp((s - p) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  const cc = ART.saint.cineCam; ART.saint.cineCam = function (V, a, t, c) {
    if (!['saiMoon', 'saiLook', 'saiFive'].includes(a.id)) return cc.apply(this, arguments); if (Settings.motion === 'reduced') return null; const s = t - a.t0, v = V.of(a.actor), w = V.of(a.target), L = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 0, f = (k, x, y, z) => (k <= 0 ? null : { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) }); if (!v) return null; const d = V.dirOf(a.actor);
    if (a.id === 'saiMoon' && w) return f(win(s, 0.7, L + 0.5, 0.7, 0.6), lerp(w.u.x + 60, w.u.x + 40, 0.5), w.u.y - 74, 1.34); if (a.id === 'saiLook') return f(win(s, 0.3, L + 0.9, 0.6, 0.6), 330, 176, 1.05); return f(win(s, 0.3, L + 0.5, 0.6, 0.6), 320, 180, 1);
  };
  const cd = ART.saint.cineDark; ART.saint.cineDark = function (V, a, t) { const s = t - a.t0, L = a.blows.length ? a.blows[a.blows.length - 1].L - a.t0 : 0; return a.id === 'saiMoon' ? 0.4 * win(s, 0.5, L, 0.6, 0.5) : a.id === 'saiLook' ? 0.36 * win(s, 0.4, L + 0.6, 0.4, 0.5) : a.id === 'saiFive' ? 0.35 * win(s, 0.4, L, 0.6, 0.6) : cd.apply(this, arguments); };
  // her eyes stay open, and a second blade goes slowly round the first
  const st0 = ART.saint.state; ART.saint.state = function (v, p, t, a) { st0.apply(this, arguments); const u = v.u, me = a && a.actor === u ? a : null; if (u.saiOpen) p.ey = 1; p.m2 = u.saiOpen ? 1 : me && me.id === 'saiEyes' ? saiS(View.dispTime(a, t), a.t0 + SEY.five, a.t0 + SEY.five + 0.8) : 0; p.m3 = p.m2 > 0 ? 156 - Math.floor(t * 8) * 2.5 : 0; };
  const sb = View.drawSlowBack; View.drawSlowBack = function (g, t) { if (this.F && this.F.units.some(saiIs)) Lens.chunky(q => saiSkyDraw(q, t)); return sb.apply(this, arguments); };
}
Object.assign(SOUNDS, {
  saiEyeS(S, t) { for (const [f, g] of [[98, 0.16], [196, 0.08], [1046, 0.05], [1109, 0.04], [2217, 0.03]]) S.tone(t, 2.4, { type: 'sine', f0: f, f1: f, gain: g, attack: 0.004 }); S.burst(t, { dur: 0.014, f: 5200, q: 1.6, gain: 0.14 }); S.thump(t, { f0: 110, f1: 30, dur: 0.8, gain: 0.4 }); },
  saiRise(S, t) { S.noise(t, 2.2, { filter: 'lowpass', f0: 90, f1: 420, gain: 0.3, attack: 1.2 }); for (const [f, d] of [[65, 0], [98, 0.2], [131, 0.5], [196, 0.8], [294, 1.1]]) S.tone(t + d, 2.6, { type: 'triangle', f0: f, f1: f * 1.005, gain: 0.07, attack: 0.8 }); },
  saiLid(S, t) { S.swish(t, { dur: 0.4, f0: 700, fp: 260, f1: 90, q: 0.8, gain: 0.26, peak: 0.6 }); S.thump(t + 0.32, { f0: 70, f1: 34, dur: 0.3, gain: 0.24 }); },
  saiTurnEye(S, t, o = {}) { S.tone(t, 0.16, { type: 'sine', f0: 1320 + 110 * (o.i || 0), f1: 1760 + 110 * (o.i || 0), gain: 0.04, attack: 0.02 }); S.scrape(t, { dur: 0.12, f0: 900, f1: 1800, q: 6, gain: 0.03, flutter: 50 }); },
});
